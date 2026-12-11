# StoreRate

A full stack store rating platform. Registered users browse stores and submit ratings from 1 to 5 stars, with a single login shared by three roles that each unlock different functionality.

Built for the Roxiler Systems FullStack Intern Coding Challenge.

**Live app:** [roxiler-storerate.vercel.app](https://roxiler-storerate.vercel.app/login)
**Repository:** [github.com/SaiReddyA-1/store-rating-app](https://github.com/SaiReddyA-1/store-rating-app)

Demo credentials are one click away on the login page, or see [Demo accounts](#demo-accounts) below.

---

## Screenshots

<table>
<tr>
<td width="33%">

**Login**
<img src="docs/screenshots/01-login.png" width="100%">

</td>
<td width="33%">

**Sign up, choose account type**
<img src="docs/screenshots/02-register.png" width="100%">

</td>
<td width="33%">

**Admin, dashboard**
<img src="docs/screenshots/03-admin-dashboard.png" width="100%">

</td>
</tr>
<tr>
<td width="33%">

**Admin, users (filter and sort)**
<img src="docs/screenshots/04-admin-users.png" width="100%">

</td>
<td width="33%">

**Admin, add user**
<img src="docs/screenshots/05-admin-add-user-modal.png" width="100%">

</td>
<td width="33%">

**Admin, user detail (store owner rating)**
<img src="docs/screenshots/06-admin-user-detail.png" width="100%">

</td>
</tr>
<tr>
<td width="33%">

**Admin, stores**
<img src="docs/screenshots/07-admin-stores.png" width="100%">

</td>
<td width="33%">

**Admin, add store**
<img src="docs/screenshots/08-admin-add-store-modal.png" width="100%">

</td>
<td width="33%">

**Normal user, store list and search**
<img src="docs/screenshots/09-user-store-list.png" width="100%">

</td>
</tr>
<tr>
<td width="33%">

**Normal user, submit or change a rating**
<img src="docs/screenshots/10-user-star-rating.png" width="100%">

</td>
<td width="33%">

**Update password (any role)**
<img src="docs/screenshots/11-update-password.png" width="100%">

</td>
<td width="33%">

**Store owner, dashboard**
<img src="docs/screenshots/12-owner-dashboard.png" width="100%">

</td>
</tr>
<tr>
<td width="33%">

**Store owner, self service store setup**
<img src="docs/screenshots/13-owner-store-setup.png" width="100%">

</td>
<td width="33%"></td>
<td width="33%"></td>
</tr>
</table>

---

## Requirements checklist

The assignment brief in one column, what was built in the other. Every bullet in the original brief is accounted for.

### Objective and roles

| Brief requirement | Status | Where |
| --- | --- | --- |
| Users submit ratings from 1 to 5 for registered stores | Done | `POST /stores/:storeId/rate`, validated `isInt({ min: 1, max: 5 })` |
| A single login system for all users | Done | One `POST /auth/login`, JWT carries the role, [Login.jsx](frontend/src/pages/Login.jsx) is the only sign in form |
| Functionality differs by role after login | Done | `authorizeRoles()` middleware server side, `<ProtectedRoute allowedRoles>` client side |
| Normal users can sign up through a registration page | Done | `POST /auth/signup`, [Register.jsx](frontend/src/pages/Register.jsx) |
| Three roles: System Administrator, Normal User, Store Owner | Done | `Role` enum in `schema.prisma` |

### System Administrator

| Brief requirement | Status | Where |
| --- | --- | --- |
| Add new stores, normal users, and admin users | Done | `POST /admin/users` (any role), `POST /admin/stores` |
| Dashboard: total users, total stores, total ratings | Done | `GET /admin/dashboard-stats`, [AdminDashboard.jsx](frontend/src/pages/AdminDashboard.jsx) |
| Add users with Name, Email, Password, Address | Done | Add User modal in [AdminUsers.jsx](frontend/src/pages/AdminUsers.jsx) |
| View store list: Name, Email, Address, Rating | Done | `GET /admin/stores`, [AdminStores.jsx](frontend/src/pages/AdminStores.jsx) |
| View user list: Name, Email, Address, Role | Done | `GET /admin/users`, [AdminUsers.jsx](frontend/src/pages/AdminUsers.jsx) |
| Filter every listing by Name, Email, Address, Role | Done | Query params on both list endpoints, filter bar on both pages |
| View user detail; show Rating when the user is a Store Owner | Done | `GET /admin/users/:id`, [AdminUserDetail.jsx](frontend/src/pages/AdminUserDetail.jsx) |
| Log out | Done | `Navbar.jsx`, clears the token and redirects to `/login` |

### Normal User

| Brief requirement | Status | Where |
| --- | --- | --- |
| Sign up and log in | Done | `POST /auth/signup`, `POST /auth/login` |
| Signup fields: Name, Email, Address, Password | Done | [Register.jsx](frontend/src/pages/Register.jsx) |
| Update password after logging in | Done | `PATCH /auth/update-password`, [UpdatePassword.jsx](frontend/src/pages/UpdatePassword.jsx) |
| View list of all registered stores | Done | `GET /stores`, [UserStoreList.jsx](frontend/src/pages/UserStoreList.jsx) |
| Search stores by Name and Address | Done | `search` query param, matched with `OR` against both columns |
| Store listing shows Name, Address, Overall Rating, own Submitted Rating | Done | `overallRating` and `userSubmittedRating` on every row returned by `GET /stores` |
| Option to submit a rating | Done | `StarRating.jsx`, `POST /stores/:storeId/rate` |
| Option to modify a submitted rating | Done | Same endpoint, an `upsert` on the existing row |
| Log out | Done | `Navbar.jsx` |

### Store Owner

| Brief requirement | Status | Where |
| --- | --- | --- |
| Log in | Done | Same single login endpoint |
| Update password | Done | Same `PATCH /auth/update-password` |
| Dashboard: users who rated their store | Done | `GET /owner/dashboard`, [OwnerDashboard.jsx](frontend/src/pages/OwnerDashboard.jsx) |
| Dashboard: average rating of their store | Done | `averageOf()` in `backend/src/utils/query.js` |
| Log out | Done | `Navbar.jsx` |

### Form validations

| Field | Brief rule | Enforced where |
| --- | --- | --- |
| Name | 20 to 60 characters | `validateInput.js` server side, `validators.js` client side |
| Address | Up to 400 characters | Same, both sides |
| Password | 8 to 16 characters, 1 uppercase, 1 special character | Same, both sides |
| Email | Standard email format | `express-validator`'s `isEmail()`, `type="email"` plus a client regex |
| Rating | Integer 1 to 5 | `isInt({ min: 1, max: 5 })`, and the star input can only emit those five values |

### Additional notes

| Brief requirement | Status | Where |
| --- | --- | --- |
| Every table supports ascending and descending sorting | Done | `SortableTable.jsx` is shared by all four tables (admin users, admin stores, user stores, owner ratings); `sortBy` / `order` query params, whitelisted server side |
| Best practices, frontend and backend | Done | See [Design decisions](#design-decisions-and-trade-offs) below |
| Database schema follows best practices | Done | See [Database schema](#database-schema) below |

---

## Design decisions and trade-offs

**Why Express, Prisma, and Postgres.** The reference material supplied with the brief specified this exact stack (Express, Prisma, JWT, bcryptjs, express-validator, React, Tailwind), down to sample code for the auth middleware and the store controller. Matching it meant the implementation could be checked directly against what the brief's authors had in mind, rather than a different but equally valid stack.

**Why JavaScript, not TypeScript.** The reference snippets are plain `.js` and `.jsx`. Diverging into TypeScript would have meant translating every sample rather than following it, for a two day deadline where that translation buys little.

**Why one Vercel project instead of two.** The frontend and backend deploy from a single project: the Vite build is served as static files, and the entire Express app runs as one serverless function mounted at `/api` (`api/index.js` re-exports the app built in `backend/src/app.js`, which never calls `listen`, `backend/src/server.js` is the only thing that does, for local development). One origin means no CORS configuration, one URL to hand a reviewer, and one deploy that cannot drift out of sync with itself. `backend/` has no `package.json` of its own on purpose; its dependencies live in the root manifest so nothing in the repo looks like a second standalone app, which is what a first attempt at splitting frontend and backend into separate Vercel projects produced by accident.

**Why the rating table has one composite unique constraint.** `Rating` carries `@@unique([userId, storeId])`. That single line is what turns "submit a rating" and "modify a rating" into one `upsert` call rather than a read followed by a branch, and it makes a duplicate row impossible at the database level, not just in application logic.

**Why averages are computed, not stored.** An `overallRating` column would need to be kept in sync on every insert, update, and delete of a rating, and could quietly drift if any code path forgot to update it. Computing it on read from the `ratings` relation means it is always correct and there is one less piece of state to keep consistent.

**Why sorting is whitelisted.** `buildOrderBy()` in `backend/src/utils/query.js` checks the requested `sortBy` value against an allowed list of column names before it reaches Prisma. A query string can choose among the columns a table actually displays; it cannot reach an arbitrary field, which closes off a class of information disclosure bugs disguised as a sort feature.

**Why login failures are deliberately vague.** A wrong email and a wrong password return the same message. Distinguishing them would let the endpoint be used to discover which email addresses are registered.

**Why signup cannot mint an administrator.** Public registration accepts a `role` of `NORMAL_USER` or `STORE_OWNER` only; a request asking for `ADMIN` is rejected by validation, and the controller narrows the value a second time before it reaches the database, so the rule holds even if the validation layer were ever bypassed.

**Why store creation has two paths.** The brief's Administrator role explicitly adds stores, and that is fully implemented. A store owner can also create their own store profile from their dashboard, live immediately with no approval step, since requiring an administrator to hand-enter every business's details before it can be rated does not reflect how either role would actually want to use the product. Both paths write the identical row: a self created store is immediately searchable, rateable, and visible in the admin table with its owner and rating attached. This is additive; it does not replace or gate the administrator's path.

**Why the Prisma client is a singleton on `globalThis`.** `node --watch` in development and a warm serverless container on Vercel both reload the module far more often than a typical long-running server would. Without the cache, each reload opens a fresh connection pool, and Postgres's connection limit is exhausted within a handful of hot reloads.

**Design system.** The interface deliberately avoids a generic component-library look: flat white and zinc surfaces, hairline borders instead of drop shadows, 6px corner radii, a near-black for primary actions, and a single vermillion accent used sparingly for links and active states. Tokens live at the top of `frontend/src/index.css`. `SortableTable.jsx` is the one component built to be reused across all four sortable tables in the app, rather than four separate table implementations.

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

`farhan.owner@storerate.com` deliberately has no store, so the Add Store form always has a selectable owner to demonstrate with, and the self service setup screen has an account ready to show.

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

`backend/` intentionally has no `package.json` of its own; its dependencies live in the root manifest. Vercel's monorepo detection otherwise treats any nested folder with its own `package.json` and a recognizable framework dependency as a second, separately deployable app, which splits one project into two that can never agree with a single `vercel.json`.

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
├── docs/screenshots/             Images used in this README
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

## Testing

Verified end to end against the live production deployment, not just locally:

- 108 automated API checks: 79 covering validation, authentication, role based access control, filtering, sorting, the rating upsert and the password update flow, plus 29 covering store owner signup, self service store creation and editing, visibility of a new store to normal users, and access control on the new endpoints
- A manual walkthrough of all three roles in the browser, confirming search by name and address, submitting and modifying a rating, both sort directions on every table, the role filter, the redirect that pushes a normal user away from an administrator route, and session survival across a page refresh
- A manual walkthrough of the full store owner journey: registering as a store owner, creating the store profile, then finding and rating that new store from a normal user account
- The production database is reseeded to the clean demo dataset described above after every test run

### Unit and integration tests

`npm test` runs 26 tests with the Node built in runner (no extra dependency): query helpers, JWT and role guards, input validation rules, and the real Express app on an ephemeral port. They run in CI on every push (`.github/workflows/ci.yml`). The system design, request pipeline and trade-offs are written up in [ARCHITECTURE.md](ARCHITECTURE.md).
