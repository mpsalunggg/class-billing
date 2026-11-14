# Architecture

Group Class Enrollment & Billing gives admins, tutors and students their own view of the same group classes. All three roles share one Supabase PostgreSQL database.

## System overview

```mermaid
flowchart LR
  subgraph HOST["Host machine (pnpm dev)"]
    FE["frontend<br/>React + Vite + Tailwind + shadcn<br/>:5173"]
    API["backend<br/>NestJS (Node.js)<br/>:3000"]
  end

  subgraph DOCKER["Docker (started by supabase start)"]
    KONG["Kong API gateway<br/>:54321"]
    AUTH["GoTrue<br/>Supabase Auth"]
    REST["PostgREST<br/>REST + RPC"]
    DB[("PostgreSQL :54322<br/>constraints · RLS · functions")]
    STUDIO["Studio :54323"]
  end

  FE -- "sign in: email + password" --> KONG
  FE -- "REST + Bearer JWT" --> API
  API -- "verify JWT, query as the user" --> KONG
  KONG --> AUTH
  KONG --> REST
  AUTH --> DB
  REST -- "RLS applies" --> DB
  STUDIO --> DB
```

| Folder | What it does |
|---|---|
| `frontend/` | The role-based UI. It talks to Supabase Auth only to sign in. Everything else goes through the API. |
| `backend/` | Checks the JWT and the user's role, validates input and builds responses such as the earnings preview. It queries the database with the user's own token, so RLS still applies. |
| `supabase/` | `config.toml` (sign-ups turned off), `migrations/` (tables, constraints, RLS, functions) and `seed.sql` (1 admin, 2 tutors, 3 students and one class with capacity 2). See [Running locally](#running-locally-docker). |
| `package.json` (root) | Holds the Supabase CLI as a dev dependency and the `setup`, `dev` and `db:*` scripts. |

## Running locally (Docker)

Supabase is made of about eight services: Postgres, Auth, the REST layer, an API gateway, Studio and a few more. The Supabase CLI starts them as Docker containers, so we don't maintain our own `docker-compose.yml`. Frontend and backend run directly on the host, which keeps hot reload fast.

| Port | Service | Runs in |
|---|---|---|
| 5173 | Frontend (Vite) | Host |
| 3000 | Backend API (NestJS) | Host |
| 54321 | Supabase API: Auth (`/auth/v1`) and REST (`/rest/v1`) behind Kong | Docker |
| 54322 | PostgreSQL | Docker |
| 54323 | Supabase Studio, a web UI to browse tables and users | Docker |

Services we don't use (email testing, Storage, Realtime, Edge Functions, Analytics) are turned off in `config.toml`, so they don't start.

The whole lifecycle is four commands, plus one after a schema change:

```bash
pnpm run setup  # start the containers, run migrations + seed.sql, write .env files
pnpm dev        # start frontend and backend
pnpm db:reset   # drop everything and rebuild from migrations + seed
pnpm db:stop    # stop the containers
pnpm db:types   # regenerate backend/src/database/database.types.ts (copied to frontend/src/types/database.ts)
```

`pnpm run setup` needs the `run`: plain `pnpm setup` is a built-in pnpm command.

We chose this over a hosted Supabase project for three reasons. Nobody needs a Supabase account or a free project slot. The URL and keys are the same on every machine, so `.env` can be generated instead of copied by hand. And the database is always rebuilt from the SQL in the repo, so a reviewer runs exactly the schema we committed.

You need Node 22 (see `.nvmrc`), pnpm and Docker Desktop (running) on the machine. Nothing else.

## Authentication

Users sign in with email and password through Supabase Auth. There is no sign-up screen, and sign-ups are disabled in `config.toml`. Every account comes from the seed.

Supabase keeps credentials in its own `auth.users` table. The email is stored there, and the password is stored only as a bcrypt hash (`encrypted_password`). Our code never stores or reads passwords.

Each user has one row in `profiles` with the same `id`. It holds the name, the role and a copy of the email (so the admin can list students; accounts only come from the seed, so the copy cannot drift). We read the role from `profiles`, not from the user's metadata, because users can edit their own metadata but cannot edit `profiles.role`.

We don't use usernames. Supabase signs users in by email, and the brief doesn't ask for usernames. Adding them would mean an extra lookup before every login.

The sign-in flow:

1. The frontend calls `signInWithPassword` and gets back a JWT.
2. Every API request sends that JWT as `Authorization: Bearer <token>`.
3. `SupabaseAuthGuard` verifies the token, and `RolesGuard` loads the role from `profiles` and checks it against the route.

### Seeded accounts (local only)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@stargeneration.test` | `password123` |
| Tutor | `tutor1@stargeneration.test` | `password123` |
| Tutor | `tutor2@stargeneration.test` | `password123` |
| Student | `student1@stargeneration.test` | `password123` |
| Student | `student2@stargeneration.test` | `password123` |
| Student | `student3@stargeneration.test` | `password123` |

The seed also creates one class with a capacity of 2, taught by Tutor 1. `seed.sql` inserts the accounts straight into `auth.users` and `auth.identities`, hashing passwords with `crypt('password123', gen_salt('bf'))`, so they work right after `supabase db reset`.

## Data model

```mermaid
erDiagram
  auth_users ||--|| profiles : "has profile"
  profiles ||--o{ classes : "tutors"
  profiles ||--o{ enrollments : "student"
  classes  ||--|| class_pricing : "has"
  classes  ||--o{ enrollments : "has"
  enrollments ||--o{ invoices : "billed by"
  classes  ||--o{ lessons : "schedules"
  profiles ||--o{ lessons : "taught by"
  classes  ||--o{ logbooks : "one per month"
  logbooks ||--o{ logbook_entries : "contains"
  lessons  ||--o| logbook_entries : "described by"
  lessons  ||--o| tutor_earnings : "earns"
  profiles ||--o{ tutor_earnings : "paid to"

  auth_users {
    uuid id PK
    text email "UNIQUE, used to sign in"
    text encrypted_password "bcrypt, managed by Supabase"
  }
  profiles {
    uuid id PK "= auth.users.id"
    text email "UNIQUE, copy of auth.users.email"
    text full_name
    enum role "admin | tutor | student"
  }
  classes {
    uuid id PK
    text name
    int capacity "CHECK > 0"
    uuid tutor_id FK
    numeric tutor_rate "per hour"
    numeric package_hours "hours per invoice, e.g. 12"
  }
  class_pricing {
    uuid class_id PK
    numeric student_rate "per hour, admin-only"
  }
  enrollments {
    uuid id PK
    uuid class_id FK
    uuid student_id FK "UNIQUE with class_id"
    enum status "pending | active | cancelled"
  }
  invoices {
    uuid id PK
    uuid enrollment_id FK
    numeric hours "package size"
    numeric rate_snapshot
    numeric amount
    enum status "unpaid | paid | void"
    timestamptz paid_at
    uuid paid_by FK
    bigint number "identity, shown as INV-0001"
    timestamptz created_at "issued"
    text void_reason
  }
  lessons {
    uuid id PK
    uuid class_id FK
    uuid tutor_id FK "who taught it"
    timestamptz start_at
    timestamptz end_at
    enum status "scheduled | cancelled"
    text cancel_reason
  }
  logbooks {
    uuid id PK
    uuid class_id FK
    date month "first day, WIB, UNIQUE with class_id"
    enum status "draft | submitted | changes_requested | approved"
    text review_note
  }
  logbook_entries {
    uuid id PK
    uuid logbook_id FK
    uuid lesson_id FK "UNIQUE"
    text topic
    text activities
    text tutor_observation
    text future_recommendation
  }
  tutor_earnings {
    uuid id PK
    uuid lesson_id FK "UNIQUE"
    uuid tutor_id FK
    numeric hours
    numeric rate_snapshot
    numeric amount
  }
```

Two numbers are calculated rather than stored, so they can't fall out of sync:

- **Hours left per student** (`student_hour_balance` view): hours bought on all paid invoices, minus the hours of finished, non-cancelled lessons since the first invoice was paid. It never goes below zero: lessons after the hours run out aren't counted until a renewal is paid.
- **Class margin** (`class_financials` view): what students paid, minus what the tutor earned.

## Where business rules live, and why

Our rule of thumb: if breaking a rule would lose money or leak data, the database enforces it. Then a bug in the API, or someone calling Supabase's REST API directly, still can't get around it. NestJS adds role checks and clear error messages on top, but it is never the only guard.

| Rule | How | Where |
|---|---|---|
| No duplicate enrollment | `UNIQUE (class_id, student_id)` | Constraint |
| Capacity not exceeded | `enroll_in_class()` locks the class row (`FOR UPDATE`), counts active and pending enrollments, then inserts. Two requests can't both take the last seat. | Function |
| Lesson ends after it starts | `CHECK (end_at > start_at)` | Constraint |
| A tutor's lessons don't overlap | `EXCLUDE USING gist (tutor_id WITH =, tstzrange(start_at, end_at) WITH &&) WHERE (status <> 'cancelled')` | Constraint (`btree_gist`) |
| Lessons change only before they start; cancelling needs a reason and can't be undone | `CHECK` on `cancel_reason`, plus a trigger that blocks edits to started or cancelled lessons | Constraint + trigger |
| A lesson's tutor is the class's tutor; changing the tutor moves future lessons and is rejected on a clash; capacity can't drop below enrolled students | Triggers on `lessons` and `classes` | Trigger |
| Times are in WIB | Stored as `timestamptz`. The month is worked out with `AT TIME ZONE 'Asia/Jakarta'`, and the UI shows and accepts WIB. | DB + UI |
| One logbook per class per month | `UNIQUE (class_id, month)` | Constraint |
| One entry per finished lesson | `UNIQUE (lesson_id)`, plus a trigger that checks the lesson has ended, isn't cancelled, and matches the logbook's class and month | Constraint + trigger |
| Only admins approve; approved logbooks are read-only | `approve_logbook()` checks the role. A trigger blocks edits and deletes on approved logbooks and their entries. | Function + trigger |
| Earnings counted once | `approve_logbook()` inserts into `tutor_earnings` with `ON CONFLICT (lesson_id) DO NOTHING`, using the rate at approval time | Function + `UNIQUE` |
| Students see a class's schedule only after paying, and only while they have hours left; tutors only their own classes | RLS on `lessons`, `enrollments`, `invoices`. At 0 hours a student still reads the lessons behind approved logbook entries (`private.in_approved_logbook`), so those logbooks stay complete. | RLS |
| Students can browse classes before enrolling | `class_catalogue` view: name, tutor name, seats left, package hours and package price (`package_hours × student_rate`). No tutor rate, and tutors can't query it. | View |
| Students can't see logbooks until approved | RLS returns only approved logbooks, and only for classes the student has paid for | RLS |
| Only the admin and that tutor see earnings | RLS on `tutor_earnings` | RLS |
| Tutors never see student rates | `student_rate` sits in `class_pricing`, which only admins can read. Students see the rate copied onto their own invoice. | Separate table + RLS |
| Only admins mark invoices Paid (simulated) | `mark_invoice_paid()` checks the role and records `paid_at` and `paid_by` | Function |
| Only admins void; a reason is required | `void_invoice()` checks the role and requires `void_reason` | Function |
| A class and its price are created and edited together | `create_class()` and `update_class()`, admin only, one transaction over `classes` and `class_pricing` | Function |
| Renewal invoice for an existing enrollment | `create_renewal_invoice()`, admin only, uses the current `package_hours` and student rate | Function |

**Why not put the rules only in NestJS?** Supabase exposes every table through its own REST API, so a check that lives only in NestJS can be skipped. App-level checks also break under concurrent requests, for example two students taking the last seat at once. Database constraints are atomic and apply no matter how the data arrives.

**Then why have NestJS at all?** It validates requests, guards routes by role, returns consistent errors, and builds the views the UI needs, such as the earnings preview before approval and the admin's overview of students, invoices, schedules and logbooks. It also keeps SQL out of the frontend.

## Backend structure (`backend/src`)

The full request and response contract is in [API.md](API.md).

```
config/            env schema (Zod, checked at boot), ConfigModule
common/            shared, no business logic
  decorators/      @CurrentUser(), @Roles(), @Public()
  errors/          ApiError, error codes, Postgres/PostgREST error → ApiError
  filters/         SupabaseExceptionFilter: everything → { error: { code, message } }
  interceptors/    { data } envelope, plus meta for a Page
  pagination/      Page, pageRange, toPage: offset pages over PostgREST ranges
  pipes/           Zod validation via StandardSchemaValidationPipe
  schemas/         shared Zod schemas: idSchema (route ids), monthSchema (YYYY-MM),
                   pageQuerySchema (page, pageSize)
  types/           AuthUser, Role
  utils/           WIB dates and month ranges, numeric conversion, run-out estimate
                   (when the scheduled lessons use up a student's hours)
database/          database.types.ts, generated by `pnpm db:types` (never edited)
supabase/          SupabaseService.forUser(token): client acting as the user, so RLS applies
auth/              global guards (verify JWT, load role from profiles, check @Roles), GET /me
health/            GET /health (public)
modules/           one folder per feature, named like the frontend feature:
                   dashboard, classes, enrollments, invoices, lessons, logbooks, earnings
```

Every module has the same shape:

```
modules/invoices/
  invoices.module.ts
  invoices.controller.ts   routes, @Roles, @Body({ schema }) / @Query({ schema })
  invoices.service.ts      Supabase queries and RPC calls with the user's token
  invoices.mapper.ts       database rows → API shapes (snake_case → camelCase)
  schemas/                 one Zod schema per request body or query
```

Services return data or `throw` the Supabase error as is; the filter maps it (database codes like `class_full` pass through, business rules are `409`). Tests: unit tests for code with logic (`*.spec.ts` next to it), and e2e tests against the local Supabase for the rules that matter (`test/*.e2e-spec.ts`). The e2e run resets the database to the seed first (`test/global-setup.ts`); `test/helpers` signs in seeded accounts and builds a realistic scenario through the database functions. Reads that several roles share (classes, lessons, logbooks) rely on RLS for which rows come back; mappers only drop role-specific fields (for example the student rate for tutors). Record lists that grow without limit (invoices, students, logbooks) are paginated with `page` and `pageSize`; services count and range the query and return a `Page`, which the envelope sends as `{ data, meta }` (see [API.md](API.md#pagination)).

## Design system (`frontend/src`)

The Star Generation colours are mapped onto shadcn's CSS variables in `index.css`. Components use names like `bg-primary` and `text-muted-foreground` instead of hex codes, so changing the brand means editing one file.

| Brand token | Value | shadcn variable |
|---|---|---|
| Navy | `#2F3F5F` | `--primary`, `--foreground`, `--hero` (home banners), `--ring`, active nav tint |
| Gold | `#F1C019` | `--accent`, `--sidebar-primary` (active nav marker), hero stat badges |
| Page / card | `#F3F5F9` / `#FFFFFF` | `--background` / `--card`; the sidebar and top bar are white too |
| Cloud | `#E6E9EF` / `#6E7585` | `--border`, `--input` / `--muted-foreground` |
| Status | `#0AB848` / `#FF2819` | `--success` (custom) / `--destructive` |
| Type | Outfit | `--font-sans`; headings 600, body 400 |
| Shape | 8px controls, 12px cards, pill badges | `--radius: 8px` (`rounded-lg`), cards `rounded-xl`, one soft `shadow-card` |

Each home page (admin dashboard, tutor schedule, student My class) opens with a navy `HeroBanner`: a greeting and two real numbers, next to a side card with the page's main action. Lists and counters get a coloured `IconTile` (an icon, or the first letter of a name) so rows are easy to tell apart.

There is also a dark theme (`.dark` in `index.css`): deep navy surfaces and sidebar, with Gold as the primary action colour. Users switch between light, dark and their device setting; the choice is saved in the browser, and a small script in `index.html` applies it before the app loads so the page doesn't flash.

The logo (`assets/logo.png`) is the official Star Generation mark, used on the login, in the sidebar and as the favicon. Three navy and gold illustrations in `assets/status/` mark the states that need more than a line of text: `empty.png` for empty lists, `not-found.png` for the 404 page and "not found" API errors, and `forbidden.png` for 401/403. `EmptyState` takes either a small icon or one of these illustrations.

The code is organised by feature. `app/` only wires the app together; each business domain lives in its own folder under `features/`.

```
app/                  app skeleton, no business logic
  providers/          theme (light / dark / system), TanStack Query, AuthProvider, toaster
  router/             route table, ROUTES constants, one routes file per role, guards
  layouts/            app layout, auth layout, nav items per role
  pages/              not found, error
features/             one folder per domain: auth, dashboard, classes, students, invoices,
                      lessons, logbooks, earnings
  <feature>/          api/ → hooks/ → schemas/ → components/ → pages/ → index.ts
components/ui/        shadcn primitives, styled only through tokens
components/layout/    app sidebar (shadcn Sidebar; a sheet on mobile), app navbar (sidebar
                      toggle, breadcrumb, WIB date, theme toggle, account menu), user menu,
                      theme toggle; data passed in as props
components/shared/    cross-feature pieces: StatusBadge, Money, WibDateTime, HoursRemaining,
                      EmptyState (icon or status illustration), ErrorState, TableSkeleton, PageHeader, BrandLogo,
                      FullPageLoader, ConfirmDialog, ReasonDialog (required reason or note),
                      DatePicker (calendar in a popover, value as YYYY-MM-DD),
                      DataPagination ("Showing 21–40 of 57" and page links), PageOutOfRange,
                      HeroBanner, StatCard, IconTile
lib/                  API client (Bearer token, ApiError, getPage, withQuery), env (checked with Zod), Supabase
                      auth client, IDR/WIB formatters, WIB months, form helpers, error toast,
                      theme context, ROUTES, shared query keys, usePageParam (?page= in the URL), tones (toneFor)
hooks/                shadcn hooks (`use-mobile` for the sidebar)
types/                database.ts (generated by `pnpm db:types`, never edited), api.ts
```

Rules:

- A feature's folders are created only when they have content.
- Other code imports a feature only through its `index.ts` (`@/features/auth`). oxlint's `no-restricted-imports` rejects deep imports.
- `components/` and `lib/` never import from `app/` or `features/`.
- UI is built from the shadcn primitives in `components/ui` (Card, Empty, Item, Alert, Spinner, Breadcrumb, Sidebar, InputGroup, ButtonGroup, Calendar, Tooltip, …). Nothing hand-rolls one of them; the shadcn files are only adjusted to the brand tokens (for example, Card uses the 12px card radius, a border and `shadow-card`).
- React context is used only for auth and theme. Server data always goes through TanStack Query; root query keys live in `lib/query-keys.ts` so a mutation in one feature can refresh another (marking an invoice paid refreshes students and the dashboard) without importing it.

Routes are grouped by role behind a guard that reads the role from `profiles`. Each role has its own sidebar, so nobody sees links to pages they can't open.

Folders follow the domain, not the role. When roles see the same data differently, each gets its own page in that domain's feature, named for what it does, and all of them share the feature's hooks:

| Feature | Admin | Tutor | Student |
|---|---|---|---|
| `classes` | `classes-page` | | `catalogue-page` (find a class, enroll) |
| `students` | `students-page` | | `my-classes-page` (seat, hours, upcoming lessons, approved logbooks) |
| `invoices` | `invoices-page` | | `my-invoices-page` |
| `lessons` | `all-lessons-page` | `schedule-page` | |
| `logbooks` | `logbooks-page`, `logbook-review-page` | `logbook-editor-page` (open a month up to a year back, write entries, submit) | `logbook-reader-page` |
| `earnings` | | `earnings-page` | |

Routing uses React Router, server data goes through TanStack Query, and forms use React Hook Form with Zod schemas that mirror the request bodies in [API.md](API.md).
