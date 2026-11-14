# Class Billing

Group class enrollment and billing for Star Generation. Admins create classes and track invoices, tutors schedule lessons and write monthly logbooks, and students pay for a package of hours, then follow their schedule and approved logbooks.

Built with TypeScript, React, NestJS, Tailwind CSS and Supabase.

## Requirements

- Node 22 (`nvm use` reads `.nvmrc`)
- pnpm 10
- Docker, running (Supabase runs locally in containers)

## Setup

```bash
pnpm install
pnpm run setup   # starts Supabase, applies migrations and seed, writes backend/.env and frontend/.env
pnpm dev         # API on http://localhost:3000/api, web app on http://localhost:5173
```

Use `pnpm run setup`, not `pnpm setup`: the latter is a built-in pnpm command.

## Seeded accounts

The seed (`supabase/seed.sql`) creates these accounts, all with the password `password123`.

| Role | Email | Password | Name |
|---|---|---|---|
| Admin | `admin@stargeneration.test` | `password123` | Nadia Putri |
| Tutor | `tutor1@stargeneration.test` | `password123` | Budi Santoso |
| Tutor | `tutor2@stargeneration.test` | `password123` | Sari Wulandari |
| Student | `student1@stargeneration.test` | `password123` | Ayu Lestari |
| Student | `student2@stargeneration.test` | `password123` | Rizky Pratama |
| Student | `student3@stargeneration.test` | `password123` | Dewi Anggraini |

The seed has one class, "English Conversation Group A" (capacity 2, taught by Budi). A quick tour: enroll two students, see the third find the class full, mark an invoice paid as admin, then schedule a lesson and write its logbook as the tutor.

## Commands

| Command | What it does |
|---|---|
| `pnpm db:reset` | Reset the database to the seed |
| `pnpm db:stop` | Stop the Supabase containers |
| `pnpm --filter backend test` | Unit tests |
| `pnpm --filter backend test:e2e` | API tests against the local database (resets it first) |
| `pnpm lint` / `pnpm build` | Lint or build both apps |

## Docs

- [ARCHITECTURE.md](docs/ARCHITECTURE.md): data model, rules and code structure
- [API.md](docs/API.md): the REST contract between the web app and the API
- [DECISIONS.md](docs/DECISIONS.md): open questions from the brief and how they were decided
- [TODO.md](docs/TODO.md): feature checklist
