# MD Partners

React Native wholesale partner app for Meri Davai field teams. The signed-in workspace uses the MD Tracker backend for partner accounts, catalog, inventory and wholesale orders.

## Setup

```sh
npm ci
cd ios && bundle install && bundle exec pod install
```

Run with `npm run android` or `npm run ios`. The backend URL is set in `src/api/config.js`. A user needs access to the catalog, CRM and wholesale sections, plus the relevant create/update permissions for mutations.

## Checks

```sh
npm test -- --runInBand
npm run lint -- --quiet
npx tsc --noEmit
cd android && ./gradlew :app:assembleDebug
```

## Android release signing

Release builds require an organization-owned keystore. Set `MD_PARTNERS_KEYSTORE_FILE`, `MD_PARTNERS_KEYSTORE_PASSWORD`, `MD_PARTNERS_KEY_ALIAS` and `MD_PARTNERS_KEY_PASSWORD` in the release build environment, then run `cd android && ./gradlew :app:bundleRelease`. The build fails if signing values are missing; debug signing is never used for release. Keep the keystore and credentials outside the repository. Confirm the application ID, version code/name, store listing and final signing identity before publishing.

## Current backend boundaries

- Customer receipts and partner visit check-ins have no backend endpoint. The app shows recorded balances, but cannot persist receipts or visits.
- The PDF created from a newly placed wholesale order is an **order summary**, not an issued tax invoice or proof of payment. Final invoice data must come from the fulfilment workflow.
- Workspace data and order creation require a network connection. There is no offline mutation queue.

See `docs/backend-integration.md` for API contracts and manual workflow checks.
