# Seeding initial data

The app needs the 5 debate rooms (and optionally philosophers/concepts) to exist.
`seed-data.json` contains them. There is no `owner` on `Room`, `Philosopher` or
`Concept`, so any signed-in user (or an API-key/admin request) can create them.

## Option A — AWS AppSync console (fastest)

1. Open the AppSync console → your `philosophiaAPI` → **Queries**.
2. Sign in with a Cognito user (use the built-in login on that page).
3. Run a `createRoom` mutation for each room in `seed-data.json`, e.g.:

   ```graphql
   mutation {
     createRoom(input: {
       name: "marxismo"
       description: "Debate sobre Marx, teoría de clase y economía política."
       roomType: IDEOLOGY
       membersCount: 0
     }) { id name }
   }
   ```

4. Repeat for `createPhilosopher` and `createConcept` as desired.

## Option B — script it

Use `aws-amplify` (Node) or `@aws-sdk/client-appsync` with a Cognito token to loop
over `seed-data.json` and fire the `create*` mutations from
`frontend/src/graphql/operations.ts`. A ~30-line Node script is enough; run it once
after `amplify push`.
