# User Preference Implementation

All user-facing frontend preferences are stored through `src/utils/storage.ts` using this pattern:

`expense-tracker:user:<normalized-user-scope>:<preference-key>`

The normalized user scope prefers the authenticated email and falls back to the user ID. The active scope is stored only in `sessionStorage`, while the authentication token remains in its existing local storage key.

## User-scoped values

- Display name
- Profile image
- Currency
- Light/dark theme
- Onboarding completion
- Finance assistant visibility
- Dashboard widget visibility
- Report chart configuration

## Registration behavior

`RegisterPage` initializes the new user's preference namespace and explicitly sets onboarding as incomplete. The authenticated layout then opens the walkthrough before normal use.

## Existing user behavior

Existing users without an onboarding key are treated as already onboarded, preventing an unexpected walkthrough after deployment. They can replay it from Settings.

## Backend note

This implementation fixes account switching on the same browser. To synchronize settings across browsers or devices, add a backend preferences API and replace the storage adapter while keeping the context interface.
