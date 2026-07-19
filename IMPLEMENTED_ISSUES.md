# Implemented Issue Resolution

## Completed frontend changes

1. **Refresh-token session flow**
   - Restores a valid tab session after browser refresh.
   - Uses one shared refresh request to prevent competing token rotations.
   - Retries the original API request once after a successful refresh.
   - Clears session data only after a failed refresh or logout.

2. **Notifications**
   - Uses one inbox query as the source of truth for all counts.
   - Adds an unread notification bell to the responsive navbar.
   - Adds safe internal navigation and a current-data sync action.

3. **Budgets and recurring transactions**
   - Budget rows show recurring commitments per category.
   - Recurring rows show the current category budget and direct navigation.
   - Category query filtering is supported between both pages.

4. **Customizable dashboard**
   - Adds a compact Customize dialog.
   - Supports focused and show-all presets.
   - Lets users independently show or hide overview, metrics, budgets, upcoming payments, goals, charts, recent activity, and smart insights.

5. **Audit trail privacy**
   - Shows business modules only.
   - Hides authentication/session activity, API routes, HTTP methods, status codes, and trace IDs.
   - Uses a responsive mobile-card table.

6. **Category and budget icons**
   - Replaces icon-name text with actual Material UI icons.
   - Uses the same icon renderer across Categories, Budgets, and Recurring Transactions.

7. **Floating calendar**
   - Adds a responsive floating mini calendar throughout the authenticated app.
   - Shows selected-day transactions and recurring items.
   - Links to the full calendar for detailed review.

8. **Expanded onboarding instructions**
   - Adds guidance for budgets, recurring schedules, savings goals, calendar, notifications, reports, audit history, and dashboard customization.

9. **Responsive behavior**
   - Adds mobile navbar notification access, card-style audit rows, responsive filters, compact dialogs, and mobile-safe floating controls.

10. **Professional minimalist UI**
    - Retains the existing green/neutral visual language while reducing technical details and optional dashboard clutter.

## Verification

- TypeScript production build: passed
- Vite production build: passed

## Category budget visibility in transaction forms

- The regular transaction form now displays the category budget for the selected transaction month and year.
- The budget preview updates immediately when the user changes the category or transaction date.
- The recurring transaction form now displays the category budget for the selected start-date month and year.
- The recurring preview explains that each generated expense is counted against the category's monthly budget.
- A subtle warning appears when the entered amount exceeds the selected category budget.

## Mobile UI/UX refinement

- Rebuilt the expense calendar for mobile with a compact date picker and day agenda.
- Added full-screen transaction details on phones.
- Converted record tables into structured mobile cards with emphasized primary values and amounts.
- Improved transaction actions, including a direct view action.
- Improved table search, filters, refresh feedback, touch targets, and responsive pagination behavior.
- Applied the responsive table treatment to accounts, budgets, categories, recurring schedules, goals, transfers, reports, audit trails, and budget forecasts.

## Session stability, navigation, search, and contextual panels (2026-07-19)

- Access-token expiry now starts a refresh workflow instead of immediately treating the user as logged out.
- Refresh calls are single-flight and run proactively before token expiry, when the tab becomes visible, when the window regains focus, and when connectivity returns.
- Temporary network errors and API outages no longer clear the local session. The session is cleared only after explicit logout or a confirmed `401/403` rejection from the refresh endpoint.
- Removed the duplicate user profile entry and profile card from the sidebar. Profile remains available from the navbar avatar menu.
- Added an Odoo-inspired transaction search menu with active filter chips and Group By options for Category, Account, Type, and Month.
- Grouped transaction results show group record counts and amount totals while preserving the normal paginated table when grouping is disabled.
- Finance Assistant now opens as a panel anchored to its floating button, matching the quick-calendar interaction.
- Create, edit, details, customization, and contribution forms now open as contextual right-side panels on desktop and full-screen sheets on phones.
