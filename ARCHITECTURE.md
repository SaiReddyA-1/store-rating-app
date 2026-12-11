# Architecture

StoreRate is a three role store rating platform: an Express API backed by PostgreSQL through Prisma, and a React single page app built with Vite. On Vercel both ship from one repository and one origin.

## System overview

```mermaid
flowchart LR
  Browser["React SPA (Vite)"] -->|"/api/*  JSON + Bearer JWT"| Api
  subgraph Vercel
    Static["Static frontend build"]
    Api["api/index.js (serverless)"] --> App["backend/src/app.js (Express)"]
  end
  Browser --> Static
  App --> Prisma["Prisma Client"]
  Prisma -->|pooled DATABASE_URL| Neon[(Neon PostgreSQL)]
```

`backend/src/app.js` builds the Express app and never calls `listen`. Two thin entry points import it: `backend/src/server.js` for local development and `api/index.js` for the Vercel function. One app definition, two runtimes, so behaviour cannot drift between dev and production.

## Request pipeline

```mermaid
flowchart LR
  Req[Request] --> Json["express.json (1 MB cap)"]
  Json --> Auth["authenticateToken: verify JWT"]
  Auth --> Role["authorizeRoles: role allow list"]
  Role --> Val["express-validator rules + handleValidation"]
  Val --> Ctl[Controller]
  Ctl --> DB[(Prisma)]
```

Order matters. Authentication runs first so anonymous callers get a 401 before any work is done. Authorization runs second so a valid but unprivileged user gets a 403. Validation runs before the controller so malformed input is a 400 and never reaches the database. Route files apply guards with `router.use(...)`, which makes "deny by default" the shape of the code: a new admin route is protected the moment it is added to the admin router.

## Data model

```mermaid
erDiagram
  USER ||--o| STORE : owns
  USER ||--o{ RATING : submits
  STORE ||--o{ RATING : receives
  USER {
    string id PK
    string email UK
    string password "bcrypt hash"
    enum role "ADMIN | NORMAL_USER | STORE_OWNER"
  }
  STORE {
    string id PK
    string email UK
    string ownerId UK
  }
  RATING {
    string id PK
    int value "1 to 5"
    string userId FK
    string storeId FK
  }
```

## Design decisions and trade-offs

| Decision | Why | Trade-off |
|---|---|---|
| Composite unique on `Rating(userId, storeId)` | The database, not application code, guarantees one rating per user per store. Submitting and editing collapse into one `upsert`, which is also race safe. | Cannot keep rating history without a schema change. |
| `Store.ownerId` is unique | A store owner owns at most one store, enforced in the schema. | Multi store owners would need a migration. |
| Role carried in the JWT | Authorization needs no database read per request. | A role change only takes effect when the 7 day token expires. Acceptable at this scale, a token version column would fix it. |
| Signup narrows `role` to two values | A crafted body can never create an ADMIN. Validation rejects it and the controller re-checks, so one layer failing is not enough to escalate. | Admins must be created by an existing admin or the seed script. |
| Same error for unknown email and wrong password on login | The response cannot be used to enumerate accounts. | Slightly less helpful message for real users. |
| `sortBy` checked against a whitelist (`buildOrderBy`) | A query string can never inject an arbitrary field name into Prisma. | New sortable columns must be added to the list on purpose. |
| Sorting by rating happens in memory | The average is derived, not stored, so it is computed from the rating rows after the query. | Fine for a listing of hundreds of stores. At larger scale store a running `avg` and `count` on `Store`, or use a SQL aggregate with pagination. |
| Prisma client cached on `globalThis` | Hot reload and warm serverless containers would otherwise open a new connection pool each time and exhaust Postgres connections. | A small amount of module level state. |
| Pooled `DATABASE_URL` at runtime, `DIRECT_URL` for `db push` | Serverless functions need a pooler. Schema changes need a direct connection. | Two connection strings to manage. |

## Testing

`npm test` runs the Node built in test runner against `backend/test`. No extra test dependency is needed.

- `query.test.js`: sort whitelist, search filter, rating average rounding.
- `auth-middleware.test.js`: missing, forged, expired and valid tokens, and role gating.
- `validation.test.js`: the name, address, password, email and rating rules from the brief, and the "no public ADMIN signup" rule.
- `app.test.js`: boots the real app on an ephemeral port and checks the health route, the JSON 404, 401 and 403 behaviour and that validation answers before any database call.

These tests deliberately stop short of the database. Controller level tests against a real Postgres are the next step, ideally in CI with a service container.

## Known limits

- No rate limiting on `/api/auth/login`. A per IP limiter or a lockout counter is the first hardening item.
- `cors()` is open because the deployed frontend is same origin. Restrict it to known origins if the API is ever hosted separately.
- Controllers return `error.message` on 500 responses, which is useful while developing and should be generic in production.
