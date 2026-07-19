# Remaining Backend Changes

> Integration update (2026-07-19): the opening-balance rule, browser refresh and
> logout endpoints, HTTP-only cookie handling, notification upsert/deactivation,
> safe action URLs, and business-only audit responses are now implemented. The
> multi-device/atomic refresh-session store and distributed production worker
> architecture remain scale follow-ups; see
> `../ExpenseTracker-Pro/docs/PRODUCTION-SCALE.md`.

## 1. Budget funding-account comparison

No Budget API or DTO change is required for this feature.

The account selector now applies to the entire Budget page instead of an individual budget. The client:

- Loads accounts from the existing Accounts endpoint.
- Lets the user choose which accounts fund the overall monthly budget.
- Adds the selected accounts' `currentBalance` values.
- Compares that total with the total budgeted amount for the selected year and month.
- Computes the funding status dynamically in the browser.
- Stores the selected account IDs in browser `localStorage` only so the page-level selection survives a refresh on the same browser.

The selection is a reporting preference, not a budget-to-account relationship. Therefore, `accountIds` must not be added to `CreateBudgetDto` or `UpdateBudgetDto`, and `/Budgets` does not need to return linked accounts.

A backend user-preference endpoint would only be needed later if this account selection must follow the same user across browsers or devices.

## 2. Account opening balance updates

`UpdateAccountDto` already includes `openingBalance`, so the client and API contract now match. The remaining requirement is server-side enforcement of the rule below.

Required server rule:

- Allow an opening-balance change only when `transactionCount === 0`.
- Reject an attempted opening-balance change when transactions exist, even if the request is made outside this client.
- Return a clear `ProblemDetails` validation response, for example: `Opening balance can't be changed once transactions exist for this account.`
- Updates that do not change `openingBalance` should continue to work normally.

The client disables the field when `transactionCount > 0`, but server enforcement is required because UI restrictions can be bypassed.

## 3. Duplicate actions

No new duplicate endpoint is required. Every Duplicate action opens the existing create dialog with copied values and submits through the existing `POST` create endpoint.

For recurring transactions, this implementation resets `startDate` to today and clears `endDate`. `lastRunDate` and `nextRunDate` are not sent in the create payload and remain server-calculated.

## 4. Web refresh-token session requirements

The client now restores a valid access token from `sessionStorage` for the current browser tab and automatically retries one failed API request after calling `POST /Auth/web/refresh`.

The refresh endpoint still needs the following server behavior so a hard refresh does not send the user back to Login:

- Store the refresh token in an HTTP-only cookie.
- Use `Secure` in production and an appropriate `SameSite` value (`Lax` for same-site deployments; `None` plus `Secure` for a genuinely cross-site frontend/API deployment).
- Set the cookie path so it is included for `/api/v1/Auth/web/refresh` and `/api/v1/Auth/web/logout`.
- Allow credentialed CORS requests from the exact frontend origin when the API is on another origin. Do not use `*` with credentials.
- Rotate refresh tokens atomically and invalidate only the token that was actually consumed. Concurrent refresh calls should not revoke the newly issued token.
- Return a successful `AuthResponseDto` containing a non-expired access token.
- Clear the refresh cookie only on explicit logout or a confirmed invalid/expired refresh session.

The access token intentionally remains session-scoped instead of being placed in persistent `localStorage`.

## 5. Notification source-of-truth

The UI now derives navbar, inbox, unread, high-priority, and critical counts from the same `GET /Notifications?unreadOnly=false` response. This removes frontend count drift.

The backend should also keep notification content synchronized with current module data:

- Generate alerts from the latest committed Accounts, Budgets, Recurring Transactions, and Financial Goals data.
- Use a stable logical key such as `(userId, type, referenceType, referenceId, condition)` for upsert behavior.
- Update an existing unread notification when its amount, due date, status, or message changes instead of treating it as an unchanged duplicate.
- Resolve or remove an active alert when its triggering condition is no longer true.
- Return only relative in-app `actionUrl` values such as `/budgets/12`; never return external or protocol-relative URLs.
- Calculate `/Notifications/summary` from the same query and filters as `/Notifications` if that endpoint remains in use by other clients.

## 6. Business-module audit endpoint

The web UI filters authentication/session modules and no longer renders routes, HTTP methods, status codes, or trace IDs. The API should enforce the same privacy boundary rather than relying only on client-side hiding.

Recommended public audit DTO:

- `id`
- `module`
- `operation`
- `entityId`
- `succeeded`
- `elapsedMilliseconds`
- `createdAtUtc`

Required server behavior:

- Exclude Auth, Authentication, Authorization, Identity, Session, Token, and Security infrastructure events from the business audit endpoint and module summary.
- Do not serialize `route`, `method`, `traceId`, raw request payloads, tokens, passwords, cookies, or other diagnostic/security fields in the client-facing response.
- Keep technical authentication and request tracing logs in the server logging/observability system, not in the user-facing audit module.
- Apply the exclusion before pagination so page totals and visible rows remain accurate.

## 7. Budget and recurring-category relationship

No API contract change is required for the current implementation. The client joins active recurring expense schedules and current-month budgets by `categoryId`:

- Budget rows show the active recurring count and estimated monthly recurring commitment for that category.
- Recurring transaction rows show the current budget for their category and link back to it.

For accurate estimates, recurring records must continue to return `amount`, `frequency`, `categoryId`, `type`, `isActive`, `startDate`, and `endDate` when applicable.

## 8. Session-stability requirements

The client now distinguishes a confirmed invalid session from a temporary refresh failure. To fully prevent unexpected logout, the refresh endpoint must follow these rules:

- Return `401` or `403` only when the refresh session is genuinely invalid, expired, revoked, or belongs to another user.
- Use `5xx`, `408`, or `429` for temporary server, timeout, or throttling conditions. Do not return `401` for infrastructure failures.
- Keep the HTTP-only refresh cookie valid while rotating tokens, and do not clear it when an unrelated API request returns `401`.
- Support overlapping browser requests safely. Use atomic refresh-token rotation or a short reuse/grace window so two near-simultaneous refresh attempts cannot invalidate the session incorrectly.
- Ensure access-token and refresh-token server clocks use UTC and allow a small clock-skew tolerance.
- Return the refreshed access token with a reliable `exp` claim or `tokenExpiresAtUtc` value so the client can refresh before expiry.
- Keep refresh-cookie lifetime longer than access-token lifetime and renew it according to the intended sliding-session policy.
