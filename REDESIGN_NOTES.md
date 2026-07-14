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

## API safety

The files under `src/api` and `src/services` were not modified. Existing request contracts and backend endpoints remain unchanged.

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
- Existing files under `src/services` and `src/api` were not changed.
