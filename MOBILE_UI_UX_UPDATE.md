# Mobile UI/UX Update

## Scope

This update improves the calendar, transactions, recurring schedules, and all record tables for mobile use while preserving the existing visual identity.

## Calendar

- Added a compact mobile month picker with large touch targets.
- Added a selected-day agenda below the month picker.
- Added clear daily totals, transaction counts, and empty-day feedback.
- Added a **Today** shortcut and accessible previous/next month controls.
- Kept the full seven-column calendar for larger screens.
- Transaction details now open full-screen on phones.
- Improved category, amount, account, notes, and recurring-status hierarchy.

## Transactions

- Mobile rows now render as structured cards instead of compressed tables.
- Category and transaction type are shown first.
- Amount is emphasized near the top of each card.
- Notes wrap cleanly on mobile instead of being truncated to one line.
- Added a dedicated **View transaction** action.
- Increased action-button touch targets.

## Other tabular records

The same mobile-card treatment was applied to:

- Accounts and recent transfers
- Budgets
- Categories
- Recurring transactions and upcoming schedules
- Financial goals and contributions
- Transfers
- Audit trails
- Reports
- Budget forecasts

## Search and filters

- Search is full-width on small screens.
- Added a clear-search button.
- Filters wrap into usable mobile controls.
- Replaced the icon-only refresh action with a labeled button.
- Added an in-progress refresh state.

## UI/UX principles applied

- Mobile-first information hierarchy
- Minimum practical touch targets
- Progressive disclosure
- Clear primary and secondary information
- Visible system status and loading feedback
- Accessible labels and keyboard focus styles
- Reduced horizontal scrolling
- Consistent spacing, card radius, and visual grouping

## Transaction table alignment fix

- Restored the desktop Type column so each row stays aligned with the Date, Category, Account, Type, Notes, Amount, and Actions headers.
- Kept the compact Type chip inside the Category card on mobile while hiding only the redundant mobile table cell.

## Mobile-only refinement (2026-07-19)

- Transaction type remains a desktop table column but is intentionally hidden from mobile record cards.
- Removed the duplicate Notes header that could shift desktop column alignment.
- Empty notes are omitted from mobile cards to reduce visual noise.
- Transaction actions use labeled, touch-friendly controls on mobile while desktop keeps compact icon actions.
- Mobile filters now share a compact row with an icon refresh control; desktop toolbar behavior is retained.
- Pagination and dialog actions were tightened for small screens, including safe-area spacing.
- Recurring and report transaction type cells are also hidden only in mobile card layouts.
