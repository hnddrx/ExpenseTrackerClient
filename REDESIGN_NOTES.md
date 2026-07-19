# ExpenseTracker UI Redesign

## What changed

- Introduced a calmer, minimalist green visual system with improved typography, spacing, cards, tables, dialogs, forms, and dark mode.
- Rebuilt the authenticated app shell with grouped navigation, a collapsible desktop sidebar, account menu, page-aware top bar, and responsive content width.
- Added a mobile bottom navigation bar for Dashboard, Activity, Budgets, Reports, and More.
- Added a global command palette. Use `Ctrl + K` on Windows/Linux or `Cmd + K` on macOS.
- Reworked the dashboard with a balance hero, savings rate, quick actions, cash-flow chart, spending breakdown, recent activity, and derived smart snapshots.
- Activated the existing Transfers page and service in the app routes and navigation.
- Added quick-create links for transactions and transfers from the dashboard.
- Redesigned the login/register shell with a modern responsive finance-oriented presentation.
- Added route-level lazy loading and production chunk splitting for faster initial loading.
- Fixed the account details transaction count display interpolation issue.

## Phase 1 Security API integration

- Connected the `/api/v1` routes for Google/mobile authentication, password recovery, notifications, consolidated audit trails, budget forecasting, and the detailed expense calendar.
- Replaced the browser-stored access token with an in-memory access token and rotating HTTP-only refresh-cookie session.
- Added automatic protected-request retry after a successful browser-session refresh and server-side logout through `/Auth/web/logout`.
- Added the required web-client header and same-origin Vite proxy used by the API's secure browser-session endpoints.
- Added view-first calendar transaction details: calendar links are read-only until **Edit Transaction** is selected.
- Added direct category budget creation and adjustment inside Budget Forecast.

## Verification

Production build completed successfully using:

```bash
npm run build
```

## Feature Expansion

- Added a Settings page with persistent global currency formatting (USD, PHP, EUR, GBP, JPY, AUD, CAD, SGD, AED, INR).
- Added client-side password confirmation and automatic login/dashboard redirect after successful registration.
- Added configurable report charts: users can show/hide chart sections and choose supported chart types.
- Added working report exports for CSV, Excel-compatible XLS, and PDF.
- Added a floating finance/navigation chatbot with quick prompts and deep links.
- Added profile photo upload, preview, replacement, and removal using browser-local storage.
- Converted primary data tables into labeled card layouts on mobile screens.
- Preserved the newer account, transaction, budget, onboarding, and PWA enhancements while updating the API integration layer.

## Chibi Assistant, Mobile, and PWA Update

- Added an original chibi anime finance mascot named **Momo** to the dashboard.
- Momo changes expression and conversation based on balance, income versus expenses, transaction count, savings rate, and top spending category.
- Added rotating personalized insights and quick actions for transactions and reports.
- Stored the registration display name locally so the dashboard and mascot can greet newly registered users by first name; existing users fall back to their email name.
- Improved mobile chart sizing, recent-activity layout, page actions, table action cells, narrow-screen cards, pagination, safe-area spacing, bottom navigation, and chatbot positioning.
- Added a complete Progressive Web App setup:
  - Web app manifest
  - 192px, 512px, maskable, and Apple touch icons
  - Service worker and app-shell caching
  - Standalone mobile display
  - Android/Chrome/Edge install prompt
  - iPhone/iPad Safari Add to Home Screen instructions
- Added the install control under **Settings → Install on your device**.
- Updated the finance chatbot so it can guide users to the app installation settings.

## Per-user preferences, onboarding, and smart widgets

- Replaced shared preference keys with user-scoped storage based on the authenticated email (with user ID fallback).
- Profile photo, display name, currency, theme, dashboard widget visibility, walkthrough completion, and report chart configuration are now isolated per user.
- Logout now clears only the authentication session; it no longer deletes or leaks another user's preferences.
- Added a mandatory first-use walkthrough for newly registered users. Existing users can replay it from Settings.
- Added editable display names and clearer account/profile controls.
- Expanded Settings with per-user appearance, dashboard controls, walkthrough replay, reset controls, and clearer privacy explanations.
- Added optional dashboard widgets for budget pulse, safe-to-spend after upcoming recurring payments, and financial goal momentum.
- Added graceful fallback messages when optional widget endpoints are unavailable.
- Removed legacy global preference keys to prevent old shared values from appearing under another account.

### Persistence scope

These frontend preferences are isolated per user on the current browser/device. Cross-device synchronization would require a backend user-preferences endpoint.

## Enforced Core Setup Flow

The first-use flow now follows the actual transaction data requirements:

1. Create at least one active account.
2. Create at least one category.
3. Create the first transaction.

Implementation details:
- Added a responsive `SetupJourney` progress card to the Dashboard, Accounts, Categories, and Transactions pages.
- The onboarding walkthrough now ends by sending a new user to Accounts.
- Categories cannot be created before an active account exists; the call-to-action redirects to Accounts.
- Transactions cannot be created before both an active account and at least one category exist.
- Direct links such as `/expenses?new=1` safely redirect to the missing prerequisite instead of opening an unusable form.
- Navigation order and mobile bottom navigation now follow Accounts → Categories → Transactions.
- The setup card disappears after the user records the first transaction.
