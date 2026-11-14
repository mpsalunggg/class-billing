# TODO

## 1. Setup & database

- [x] Root `package.json` + Supabase CLI (`setup`, `dev`, `db:reset`, `db:stop`)
- [x] `supabase/config.toml`: sign-up off, unused services off
- [x] `pnpm setup` writes `.env` files for frontend and backend
- [x] Migration: tables + enums
- [x] Constraints: unique enrollment, `end > start`, no tutor overlap, 1 logbook/class/month, 1 entry/lesson
- [x] Functions: `enroll_in_class`, `mark_invoice_paid`, `void_invoice`, `create_renewal_invoice`, `create_class`, `update_class`, `submit_logbook`, `approve_logbook`, `request_changes`
- [x] Triggers: entry only for ended lesson, approved logbook read-only, lessons change only before start
- [x] Class edits: capacity not below enrolled, tutor change rejected on schedule clash
- [x] Views: `student_hour_balance` (counted from `paid_at`), `class_financials`, `class_catalogue`
- [x] RLS for every table
- [x] `seed.sql`: 1 admin, 2 tutors, 3 students, 1 class (capacity 2)
- [x] Generate TypeScript types

## 2. Auth & layout

- [x] Login page (email + password, error message, no sign-up)
- [x] NestJS `SupabaseAuthGuard` + `RolesGuard`
- [x] NestJS per-request Supabase client (user's token) + Zod validation pipe
- [x] Frontend `lib/`: API client (Bearer token), Supabase auth client, IDR and WIB formatters
- [x] Route guard per role + redirect after login
- [x] Star Generation theme tokens (Navy, Gold, DM Sans, 6px)
- [x] Sidebar layout per role, user info, sign out
- [x] Shared components: `StatusBadge`, `Money`, `WibDateTime`, `HoursRemaining`, `EmptyState`

## 3. Admin

- [x] Dashboard: unpaid invoices, active students, lessons this month, margin
- [x] "Needs your attention" list
- [x] Class profitability table
- [x] Classes: list, create, edit (rates, capacity, tutor, package hours)
- [x] Students: enrollment status, hours bought / used / left, issue renewal invoice
- [x] Invoices: filter, mark paid, void with reason
- [x] Schedules: all lessons per month, cancel with reason
- [x] Logbook review: entries, earnings preview, approve, request changes

## 4. Tutor

- [ ] Schedule: next lesson, monthly list
- [ ] Schedule lesson (overlap check, WIB)
- [ ] Cancel lesson with reason (before it starts)
- [ ] Logbook: write / edit entries for ended lessons
- [ ] Finalise and submit; fix after changes requested
- [ ] Earnings: earned, waiting for approval, per lesson (no student rates)

## 5. Student

- [ ] Find a class: seats left, price, enroll → invoice
- [ ] Full class: enroll disabled
- [ ] My class (unpaid): seat reserved, waiting for payment
- [ ] My class (paid): hours left, upcoming lessons
- [ ] Approved logbooks only
- [ ] Invoices list

## 6. Submission

- [ ] `README.md`: setup from fresh clone + seeded logins
- [ ] `ARCHITECTURE.md` matches the final code
- [ ] `DECISIONS.md`: 5 open decisions, improvements, next day
- [x] `API.md`: API contract for the frontend
