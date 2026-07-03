# Philosophia — manual AWS Console setup (no Amplify CLI)

This builds the backend by hand in the AWS Console: **Cognito** (auth) +
**AppSync** (GraphQL API) + **DynamoDB** (tables). At the end you create one
config file and the React app I already built connects to it — no code changes.

> Reality check: this is the most manual path. Budget a few hours. The #1 cause
> of "a feature shows nothing" is a **GSI name/key mismatch** — the index names
> below must match exactly. Do them in order.

Pick one **region** (e.g. `us-east-1`) and use it for everything.

---

## Phase A — Cognito User Pool

1. Cognito → **Create user pool**.
2. Sign-in options: **Email**.
3. Password policy / MFA: defaults are fine (MFA optional/off for MVP).
4. Self-service sign-up: **enabled**. Required attribute: **email**. Add
   **preferred_username** as a writable attribute (the app stores the username there).
5. Email: "Send email with Cognito" (fine for testing).
6. **App client**: create a **public client** (SPA) — **no client secret**.
   Enable auth flows: `ALLOW_USER_SRP_AUTH` and `ALLOW_USER_PASSWORD_AUTH`.
7. After creation, note these — you'll need them in Phase E:
   - **User Pool ID** (e.g. `us-east-1_xxxx`)
   - **App client ID**
   - **Region**

---

## Phase B — DynamoDB tables

Create each table below. **Partition key** = `id` (String) for all of them.
Then add the **Global Secondary Indexes (GSI)** listed — index name and keys
must match exactly. All keys are type **String**. Use **On-demand** capacity.

| Table (name it anything, e.g. `Philosophia-User`) | GSIs (name → PK, SK) |
|---|---|
| **User** | `byUsername` → username · `byEmail` → email |
| **Post** | `byUser` → userID, createdAt |
| **Comment** | `byPost` → postID, createdAt · `byUser` → userID · `byParent` → parentCommentID |
| **Reaction** | `byPost` → postID · `byComment` → commentID · `byUser` → userID |
| **Room** | `byName` → name |
| **UserRoom** | `byUser` → userID, roomID · `byRoom` → roomID, userID |
| **RoomMessage** | `byRoom` → roomID, createdAt |
| **UserFollows** | `byFollower` → followerID, followedID · `byFollowed` → followedID, followerID |
| **Philosopher** | `byIdeology` → mainIdeology |
| **Concept** | `byName` → name |

> For each GSI, project **All attributes**.

---

## Phase C — AppSync API

1. AppSync → **Create API** → **GraphQL APIs / Design from scratch**.
2. Authorization mode: **Amazon Cognito User Pool** → select the pool from Phase A.
   (Optionally add **API key** as a secondary mode if you want to seed without login.)
3. **Schema** → paste the entire contents of
   [`amplify-manual/schema.appsync.graphql`](../amplify-manual/schema.appsync.graphql) → **Save**.
4. **Data sources** → for each DynamoDB table from Phase B, click **Create data
   source** → type **DynamoDB** → pick the table. Name them memorably
   (`UserTable`, `PostTable`, …).

---

## Phase D — Resolvers

Attach a resolver to each field in the schema. Use the **APPSYNC_JS** runtime
(the "Add resolver" dialog → unit resolver → JS). Below are the reusable
patterns — copy, swap the table/index/keys per field. `@aws-appsync/utils` is
available in the JS runtime.

### D1. Create (PutItem) — e.g. `Mutation.createPost`, `createComment`, `createRoom`, `createRoomMessage`, `createReaction`, `createUserRoom`, `createUserFollows`, `createUser`*, `createPhilosopher`, `createConcept`

```js
import { util } from '@aws-appsync/utils'

export function request(ctx) {
  const id = ctx.args.input.id ?? util.autoId()   // createUser passes its own id (Cognito sub)
  const now = util.time.nowISO8601()
  return {
    operation: 'PutItem',
    key: util.dynamodb.toMapValues({ id }),
    attributeValues: util.dynamodb.toMapValues({
      ...ctx.args.input,
      id,
      createdAt: now,
      updatedAt: now,
    }),
  }
}
export const response = (ctx) => ctx.result
```
*For `createUser`, keep `ctx.args.input.id` (do not autoId) — it must equal the Cognito user's `sub`.
`createRoomMessage`/`createReaction` don't need `updatedAt`; harmless if present.

### D2. Get by id — `Query.getUser`, `Query.getPost`, `Query.getRoom`

```js
import { util } from '@aws-appsync/utils'
export const request = (ctx) => ({
  operation: 'GetItem',
  key: util.dynamodb.toMapValues({ id: ctx.args.id }),
})
export const response = (ctx) => ctx.result
```

### D3. Delete — `Mutation.deletePost`, `deleteComment`, `deleteReaction`, `deleteUserRoom`, `deleteUserFollows`

```js
import { util } from '@aws-appsync/utils'
export const request = (ctx) => ({
  operation: 'DeleteItem',
  key: util.dynamodb.toMapValues({ id: ctx.args.input.id }),
})
export const response = (ctx) => ctx.result
```

### D4. Update — `Mutation.updateUser`, `Mutation.updateRoom`

Simplest reliable approach: read-modify via PutItem is awkward; use UpdateItem.

```js
import { util } from '@aws-appsync/utils'
export function request(ctx) {
  const { id, ...rest } = ctx.args.input
  const sets = []
  const values = {}
  const names = {}
  Object.keys(rest).forEach((k, i) => {
    if (rest[k] === undefined) return
    sets.push(`#k${i} = :v${i}`)
    names[`#k${i}`] = k
    values[`:v${i}`] = rest[k]
  })
  values[':u'] = util.time.nowISO8601()
  return {
    operation: 'UpdateItem',
    key: util.dynamodb.toMapValues({ id }),
    update: {
      expression: `SET ${sets.join(', ')}${sets.length ? ',' : ''} updatedAt = :u`,
      expressionNames: names,
      expressionValues: util.dynamodb.toMapValues(values),
    },
  }
}
export const response = (ctx) => ctx.result
```

### D5. Query a GSI — `getUserByUsername`, `commentsByPost`, `reactionsByPost`, `userRoomsByUser`, `userFollowsByFollower`, `userFollowsByFollowed`, `philosophersByIdeology`

Swap `index`, the key field name, and the arg. Example = `commentsByPost`:

```js
import { util } from '@aws-appsync/utils'
export function request(ctx) {
  return {
    operation: 'Query',
    index: 'byPost',                                   // ← GSI name
    query: {
      expression: 'postID = :pk',                      // ← GSI PK field
      expressionValues: util.dynamodb.toMapValues({ ':pk': ctx.args.postID }),
    },
    limit: ctx.args.limit ?? 100,
    nextToken: ctx.args.nextToken,
  }
}
export function response(ctx) {
  return { items: ctx.result.items, nextToken: ctx.result.nextToken }
}
```

Mapping of the rest:
| Field | index | PK expression / arg |
|---|---|---|
| `getUserByUsername` | `byUsername` | `username = :pk` / `ctx.args.username` |
| `reactionsByPost` | `byPost` | `postID = :pk` / `ctx.args.postID` |
| `userRoomsByUser` | `byUser` | `userID = :pk` / `ctx.args.userID` |
| `userFollowsByFollower` | `byFollower` | `followerID = :pk` / `ctx.args.followerID` |
| `userFollowsByFollowed` | `byFollowed` | `followedID = :pk` / `ctx.args.followedID` |
| `philosophersByIdeology` | `byIdeology` | `mainIdeology = :pk` / `ctx.args.mainIdeology` |

### D6. Query a GSI with sort — `roomMessagesByRoom` (index `byRoom`, SK `createdAt`)

```js
import { util } from '@aws-appsync/utils'
export function request(ctx) {
  return {
    operation: 'Query',
    index: 'byRoom',
    query: {
      expression: 'roomID = :pk',
      expressionValues: util.dynamodb.toMapValues({ ':pk': ctx.args.roomID }),
    },
    scanIndexForward: (ctx.args.sortDirection ?? 'ASC') === 'ASC',
    limit: ctx.args.limit ?? 50,
  }
}
export function response(ctx) {
  return { items: ctx.result.items, nextToken: ctx.result.nextToken }
}
```

### D7. Scan (+ optional filter) — `listPosts`, `listRooms`, `listPhilosophers`, `listConcepts`

`listPosts` supports the search filter; the others just scan. Example = `listPosts`:

```js
import { util } from '@aws-appsync/utils'
export function request(ctx) {
  const req = { operation: 'Scan', limit: ctx.args.limit ?? 20, nextToken: ctx.args.nextToken }
  const f = ctx.args.filter
  const term = f?.or?.[0]?.content?.contains
  if (term) {
    req.filter = {
      expression: 'contains(content, :t)',
      expressionValues: util.dynamodb.toMapValues({ ':t': term }),
    }
  }
  return req
}
export function response(ctx) {
  return { items: ctx.result.items, nextToken: ctx.result.nextToken }
}
```
(For `listRooms`/`listPhilosophers`/`listConcepts`, drop the filter block.)

### D8. Nested field resolvers (optional but recommended) — `Post.user`, `Comment.user`, `UserFollows.follower`, `UserFollows.followed`

These populate the author on posts/comments. Attach to the field, data source =
UserTable:

```js
import { util } from '@aws-appsync/utils'
export const request = (ctx) => ({
  operation: 'GetItem',
  key: util.dynamodb.toMapValues({ id: ctx.source.userID }),  // followerID/followedID for UserFollows
})
export const response = (ctx) => ctx.result
```
If you skip these, the app still works — avatars just fall back to the first
letter and usernames may be blank on some cards.

### D9. Subscription — `onCreateRoomMessage`

No resolver needed. The `@aws_subscribe` directive in the schema wires it to
`createRoomMessage` automatically. AppSync applies the `roomID` argument as an
enhanced subscription filter.

---

## Phase E — Connect the frontend

Create **`frontend/src/amplifyconfiguration.json`** (git-ignored) with your
values from Phases A + C:

```json
{
  "aws_project_region": "us-east-1",
  "aws_appsync_graphqlEndpoint": "https://XXXX.appsync-api.us-east-1.amazonaws.com/graphql",
  "aws_appsync_region": "us-east-1",
  "aws_appsync_authenticationType": "AMAZON_COGNITO_USER_POOLS",
  "aws_cognito_region": "us-east-1",
  "aws_user_pools_id": "us-east-1_XXXX",
  "aws_user_pools_web_client_id": "XXXXXXXX"
}
```

- Endpoint: AppSync → **Settings → API URL**.
- The app's `src/amplify.ts` auto-loads this file. No code changes needed.

Then:

```bash
cd frontend
npm run dev          # http://localhost:5173 — sign up, confirm email, log in
```

---

## Phase F — Seed the rooms

Once you can log in (Phase E), seed the 5 rooms + philosophers + concepts:

```bash
cd frontend
SEED_EMAIL=you@example.com SEED_PASSWORD='YourPass1!' npm run seed
```

Or paste `createRoom` mutations by hand in the AppSync **Queries** tab
(see [`seed/seed-data.json`](../seed/seed-data.json)).

---

## Quick verification

- Sign up → confirm code → land on the DNA quiz → feed.
- Create a post → it appears.
- Open a room in two browsers → messages sync live (tests the subscription).
- Profile shows the DNA donut.

If a list is empty but no error: re-check that GSI's **name and keys** against
Phase B — that's almost always the cause.
