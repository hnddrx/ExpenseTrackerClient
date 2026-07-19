# ExpenseTracker Client

React 19, TypeScript, Vite, Material UI, and TanStack Query client for the
ExpenseTracker Pro .NET 8 API.

## Connected API features

- Email/password registration and login
- Browser-safe rotating sessions with an HTTP-only refresh cookie
- Google sign-in and passwordless mobile registration/login
- Forgot-password and reset-password pages
- Dashboard, accounts, transactions, transfers, categories, and budgets
- Recurring transactions, financial goals, reports, and settings
- Three-to-twelve-month budget forecast with in-page budget creation and adjustment
- Daily expense calendar with protected, view-first transaction deep links
- Notifications and consolidated audit trails
- Progressive Web App installation, onboarding, and user-scoped preferences
- Account opening-balance controls, duplicate actions, and budget funding comparison
- Smart MoMo conversations grounded in the signed-in user's current finance data, with no external AI model

## Local development (Windows PowerShell)

The API should be running at `http://localhost:5283`. In PowerShell, first move
to the client folder that contains `package.json`, then run:

```powershell
pnpm.cmd install
if (!(Test-Path ".env.local")) { Copy-Item ".env.example" ".env.local" }
pnpm.cmd dev
```

Open `http://localhost:5173`.

The Vite development server proxies `/api` to the API, so the browser sees one
origin and the HTTP-only session cookie works without putting refresh tokens in
JavaScript storage. If the API uses another port, change
`VITE_API_PROXY_TARGET` in `.env.local`.

## Optional Google sign-in

Set the same Google Web client ID in both applications:

```dotenv
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

In Google Cloud, add `http://localhost:5173` as an Authorized JavaScript origin.
The API value belongs in .NET user secrets under
`AuthenticationProviders:Google:ClientId`.

## Build verification

```powershell
pnpm.cmd build
```

`dist` contains the production client. For a deployed client, use an HTTPS
reverse proxy that sends `/api` to the API and all other routes to the static
client. This preserves the same-origin cookie model used during development.

## Important configuration

- Do not place access tokens, refresh tokens, provider secrets, or API keys in
  `.env.local`. Vite variables are visible to the browser.
- `VITE_GOOGLE_CLIENT_ID` is a public OAuth client identifier, not a secret.
- Keep `VITE_API_BASE_URL=/api/v1` when using the local proxy or a same-origin
  production reverse proxy.

## Latest UI/session refinements

- Stable web-session recovery with proactive access-token refresh
- Navbar-only user profile access
- Odoo-inspired transaction Filters and Group By controls
- Anchored Finance Assistant panel
- Right-side contextual form/detail panels on desktop and full-screen sheets on mobile

See `SESSION_AND_SEARCH_UPDATE.md` and `BACKEND_CHANGES_REQUIRED.md` for implementation and server requirements.
