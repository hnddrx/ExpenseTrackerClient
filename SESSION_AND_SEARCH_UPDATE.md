# Session, Search, and Contextual UI Update

## Session behavior

The app no longer interprets access-token expiration as an immediate logout. It attempts to renew the web session before expiry and when the user returns to the tab. Temporary connectivity or server errors preserve the current workspace instead of redirecting to Login. Only explicit logout or a confirmed refresh-session rejection clears the session.

## User profile navigation

The duplicate sidebar profile entry and sidebar profile card were removed. The navbar avatar is now the single entry point for Profile, Settings, theme controls, and Logout.

## Odoo-inspired transaction search

The Transactions list now has a combined search-options menu:

- Filters: Income and Expense
- Group By: Category, Account, Type, and Month
- Visible chips for active filters and grouping
- Group record counts and amount totals
- Normal pagination when no grouping is active

## Contextual panels

The Finance Assistant opens beside its floating action button, like the quick calendar. Main create, edit, details, contribution, and customization flows open from the right side on desktop and as full-screen sheets on mobile. Confirmation dialogs and command search remain centered because they are short, interruptive actions rather than workspace forms.
