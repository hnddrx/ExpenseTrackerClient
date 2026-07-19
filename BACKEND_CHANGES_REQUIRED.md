# Remaining Backend Changes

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
