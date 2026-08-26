# StoreRate

A full stack store rating platform. Registered users browse stores and submit ratings from 1 to 5 stars, with a single login shared by three roles that each unlock different functionality.

Built for the Roxiler Systems FullStack Intern Coding Challenge.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Backend | Express.js on Node 18+ |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JSON Web Tokens, bcryptjs (10 salt rounds) |
| Validation | express-validator |
| Frontend | React 18, bootstrapped with Vite |
| Routing and state | React Router v6, React Context API |
| HTTP client | Axios |
| Styling | Tailwind CSS v4 |
| Icons | lucide-react |
| Hosting | Vercel, single project serving the SPA and the API |

---

## Roles and features

### System Administrator

- Dashboard with total users, total stores and total submitted ratings
- Add new users with any role: administrator, normal user or store owner
- Add new stores and assign each to a store owner
- User listing showing Name, Email, Address and Role
- Store listing showing Name, Email, Address and overall Rating
- Filter every listing by Name, Email, Address and Role
- User detail view, which additionally shows the store rating when the user is a store owner
- Ascending and descending sorting on every listing
- Log out

### Normal User

- Sign up through the registration page and log in
- Update the password after logging in
- Browse all registered stores
- Search stores by Name and by Address
- Each store shows its overall rating and the rating this user submitted
- Submit a rating, and modify it later
- Log out

### Store Owner

- Register directly from the signup page by choosing the "I run a store" account type, or be created by an administrator
- Log in and update the password
- Create their own store profile, which goes live immediately with no approval step
- Edit that profile later, so the name, email and address stay current
- Dashboard showing the average rating of the store they manage
- Table of the users who rated the store, with each rating and when it was last changed
- Sorting on that table
- Log out

### Two ways a store gets listed

The brief asks for stores to be added by the administrator, and that path is fully implemented on the admin stores page. Store owners can also list their own store from their dashboard, which saves an administrator from doing data entry for every new business.

Both routes write the same row, so a self created store is immediately visible in the user listing, searchable by name and address, rateable, and present in the admin store table with its owner and rating attached. There is deliberately no approval queue.

---

## Form validations

Enforced on the server by `backend/src/middleware/validateInput.js`, and mirrored in the browser by `frontend/src/utils/validators.js` so errors appear inline before a request is sent.

| Field | Rule |
| --- | --- |
| Name | Minimum 20 characters, maximum 60 |
| Address | Maximum 400 characters |
| Password | 8 to 16 characters, at least one uppercase letter and one special character |
| Email | Standard email format |
| Rating | Whole number from 1 to 5 |

The brief lists these rules in a single block without tying them to one specific form, so the 20 to 60 character name rule is applied to store names as well as user names.

---

## Demo accounts

Created by the seed script. Every password satisfies the rules above.

| Role | Email | Password |
| --- | --- | --- |
| System Administrator | `admin@storerate.com` | `Admin@1234` |
| Store Owner | `rajesh.owner@storerate.com` | `Owner@1234` |
| Store Owner (no store assigned) | `farhan.owner@storerate.com` | `Owner@1234` |
| Normal User | `ananya@example.com` | `User@1234` |

All five seeded store owners share `Owner@1234` and all six seeded normal users share `User@1234`. The login screen has one click buttons that fill these in.

`farhan.owner@storerate.com` deliberately has no store, so the Add Store form always has a selectable owner to demonstrate with.

---

## Running locally

### Prerequisites

- Node.js 18 or newer
- A PostgreSQL database. Any of these work: a free [Neon](https://neon.tech) project, a local install, or Docker.

### 1. Install

```bash
npm install
```

This installs the frontend workspace and the backend dependencies at the root, then runs `prisma generate`.

### 2. Configure the environment

Copy the template and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Connection string used at runtime. On Neon, use the **pooled** string, whose host contains `-pooler`. |
| `DIRECT_URL` | Direct connection, used by `prisma db push`. On Neon this is the string without `-pooler`. |
| `JWT_SECRET` | Any long random string. Generate one with the command below. |
| `API_PORT` | Local API port. Defaults to 5000. |

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

For a local database without installing Postgres:

```bash
docker run -d --name storerate-pg -e POSTGRES_USER=devuser -e POSTGRES_PASSWORD=devpass -e POSTGRES_DB=storerate -p 5433:5432 postgres:16-alpine
```

Then set both `DATABASE_URL` and `DIRECT_URL` to `postgresql://devuser:devpass@localhost:5433/storerate?schema=public`.

### 3. Create the schema and seed it

```bash
npm run db:push
```

```bash
npm run db:seed
```

The seed creates 1 administrator, 5 store owners, 4 stores, 6 normal users and 18 ratings. It clears existing rows first, so it is safe to run again.

### 4. Start

```bash
npm run dev
```

The frontend runs on <http://localhost:5173> and the API on <http://localhost:5000>. Vite proxies `/api` to the API, so the browser only ever talks to one origin, exactly as it does in production.

### Available scripts

| Command | Effect |
| --- | --- |
| `npm run dev` | API and frontend together |
| `npm run build` | Production build of the frontend |
| `npm run db:push` | Apply the Prisma schema to the database |
| `npm run db:seed` | Reset and repopulate the demo data |
| `npm run db:studio` | Open Prisma Studio |

---

## Deploying to Vercel

The whole application deploys as **one** Vercel project. The Vite build is served as static files and the Express app runs as a single serverless function mounted at `/api`, so there is no CORS configuration and only one URL to manage.

1. **Create a Neon database.** Sign up at [neon.tech](https://neon.tech), create a project, and copy two connection strings from the dashboard: the pooled one (host contains `-pooler`) and the direct one.
2. **Import the repository on Vercel.** Add New, then Project, then select this repo. The settings in `vercel.json` are picked up automatically, so leave the build and output fields alone.
3. **Add the environment variables** under Settings, then Environment Variables:
   - `DATABASE_URL` set to the pooled Neon string
   - `DIRECT_URL` set to the direct Neon string
   - `JWT_SECRET` set to a long random string
4. **Deploy.**
5. **Create the schema and seed the live database** from your machine, pointing at Neon. Temporarily set your local `.env` to the Neon strings, then run `npm run db:push` followed by `npm run db:seed`.

### How the routing works

`vercel.json` declares two rewrites:

```json
{ "source": "/api/(.*)", "destination": "/api" },
{ "source": "/(.*)", "destination": "/index.html" }
```

The second is the SPA fallback, so a deep link like `/admin/users` reaches React Router instead of returning a 404.

Without it, `api/index.js` would only answer the bare `/api` path. The rewrite funnels every `/api/*` request into that single function, where Express handles its own routing. Vercel applies rewrites only after a filesystem lookup misses, so static assets are unaffected, and the `vite` framework preset supplies the SPA fallback for client side routes.

`backend/src/app.js` builds the Express app without calling `listen`. Two entry points import it: `backend/src/server.js` for local development, and `api/index.js` for Vercel. An Express app is already a `(req, res)` handler, which is what the Vercel Node runtime expects.

---

## Project structure

```
store-rating-app/
├── api/
│   └── index.js                  Vercel serverless entry, re-exports the Express app
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma         Models, relations and constraints
│   │   └── seed.js               Demo dataset
│   └── src/
│       ├── app.js                Express app, no listen
│       ├── server.js             Local dev entry point
│       ├── config/prisma.js      PrismaClient singleton
│       ├── controllers/          auth, admin, store, owner
│       ├── middleware/           authMiddleware.js, validateInput.js
│       ├── routes/               One router per resource
│       └── utils/query.js        Sorting, filtering and average helpers
├── frontend/
│   └── src/
│       ├── api/axiosInstance.js  Base URL and token interceptors
│       ├── components/           Navbar, StarRating, SortableTable, Modal, ...
│       ├── context/AuthContext.jsx
│       ├── pages/                One page per route
│       ├── App.jsx               Routes and guards
│       └── index.css             Design tokens and component classes
├── vercel.json
└── package.json                  npm workspaces
```

---

## Database schema

Three models, defined in `backend/prisma/schema.prisma`.

```
User  1 ─── 0..1  Store     a store owner manages at most one store
User  1 ─── *     Rating    a normal user submits many ratings
Store 1 ─── *     Rating    a store receives many ratings
```

Points worth calling out:

- `Role` is a Postgres enum: `ADMIN`, `NORMAL_USER`, `STORE_OWNER`.
- `Rating` carries `@@unique([userId, storeId])`. That constraint is what keeps one rating per user per store true at the database level, and it lets "submit a rating" and "modify a rating" collapse into a single `upsert` rather than a read followed by a branch.
- `User.email` and `Store.email` are unique.
- Deleting a user or a store cascades to their ratings, so no orphan rows survive.
- `name` and `address` are length capped in the column type as well as in the validation layer.
- Average ratings are computed on read rather than stored, so they can never drift out of sync with the underlying rows.

---

## API reference

All routes are prefixed with `/api`. Every route except signup, login and health requires an `Authorization: Bearer <token>` header.

### Auth

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/signup` | Public | Register. Accepts a `role` of `NORMAL_USER` or `STORE_OWNER`. `ADMIN` is rejected. |
| POST | `/auth/login` | Public | Single login for all three roles. |
| GET | `/auth/me` | Any signed in role | Restores the session after a page refresh. |
| PATCH | `/auth/update-password` | Any signed in role | Verifies the current password first. |

### Admin

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/admin/dashboard-stats` | Total users, stores and ratings |
| GET | `/admin/users` | Filter by `name`, `email`, `address`, `role`. Sort with `sortBy` and `order`. |
| POST | `/admin/users` | Create a user of any role |
| GET | `/admin/users/:id` | Detail, including the store rating for a store owner |
| GET | `/admin/store-owners` | Store owners with no store yet, for the Add Store form |
| GET | `/admin/stores` | Filter by `name`, `email`, `address`. Sort, including by `rating`. |
| POST | `/admin/stores` | Create a store and bind it to an owner |

### Stores

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/stores` | Any signed in role | Listing with `search` across name and address, plus `overallRating` and `userSubmittedRating` per row |
| POST | `/stores/:storeId/rate` | Normal user | Submit or modify a rating |

### Owner

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/owner/dashboard` | The owner store, its average rating, and everyone who rated it |
| POST | `/owner/store` | Create the store this owner manages. One per owner. |
| PATCH | `/owner/store` | Edit that store profile |

---

## Implementation notes

- **Sorting is whitelisted.** `buildOrderBy` in `backend/src/utils/query.js` checks the requested column against an allowed list before it reaches Prisma, so a query string cannot order by an arbitrary field.
- **Rating sorting happens in memory.** An average is a computed aggregate rather than a stored column. Unrated stores sink to the bottom in both directions instead of being treated as zero.
- **Password hashes never leave the server.** Every controller selects explicit fields rather than returning the whole record.
- **Login failures are deliberately vague.** A wrong email and a wrong password produce the same message, so the endpoint cannot be used to discover which addresses are registered.
- **Signup cannot mint an administrator.** Public registration accepts only `NORMAL_USER` or `STORE_OWNER`. A request asking for `ADMIN` is rejected outright by validation, and the controller narrows the value a second time before it reaches the database. Only an existing administrator can create privileged accounts.
- **A store owner owns at most one store.** The unique `ownerId` enforces it in the schema, and both the admin and the self service paths check first so a second attempt returns a clear conflict rather than a raw constraint error.
- **Every store needs an owner.** The Add Store form lists only store owners who do not already manage one. If that list is empty it points the administrator at the users page to create one first.
- **The Prisma client is cached on `globalThis`.** Both `node --watch` in development and warm serverless containers on Vercel would otherwise open a new connection pool on each reload and exhaust the database connection limit.
- **Design.** The interface follows a flat system: white and zinc surfaces, hairline borders instead of drop shadows, 6px radii, a near black for primary actions and a vermillion accent used sparingly. Tokens live at the top of `frontend/src/index.css`.

---

## Testing

Verified end to end against a live database before deployment:

- 110 automated API checks: 79 covering validation, authentication, role based access control, filtering, sorting, the rating upsert and the password update flow, plus 31 covering store owner signup, self service store creation and editing, visibility of a new store to normal users, and access control on the new endpoints
- A manual walkthrough of all three roles in the browser, confirming search by name and address, submitting and modifying a rating, both sort directions on every table, the role filter, the redirect that pushes a normal user away from an administrator route, and session survival across a page refresh
- A manual walkthrough of the full store owner journey: registering as a store owner, creating the store profile, then finding and rating that new store from a normal user account
