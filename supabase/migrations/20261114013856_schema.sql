-- Schema: enums, tables, constraints and indexes.
-- Views, functions, triggers and RLS live in later migrations.

create extension if not exists btree_gist with schema extensions;

-- Enums ---------------------------------------------------------------------

create type public.app_role          as enum ('admin', 'tutor', 'student');
create type public.enrollment_status as enum ('pending', 'active', 'cancelled');
create type public.invoice_status    as enum ('unpaid', 'paid', 'void');
create type public.lesson_status     as enum ('scheduled', 'cancelled');
create type public.logbook_status    as enum ('draft', 'submitted', 'changes_requested', 'approved');

-- People --------------------------------------------------------------------

create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null check (length(trim(full_name)) > 0),
  role       public.app_role not null,
  created_at timestamptz not null default now()
);

-- Classes and pricing -------------------------------------------------------

create table public.classes (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(trim(name)) > 0),
  capacity      int not null check (capacity > 0),
  tutor_id      uuid not null references public.profiles (id),
  tutor_rate    numeric(14,2) not null check (tutor_rate >= 0),
  package_hours numeric(6,2)  not null check (package_hours > 0),
  created_at    timestamptz not null default now()
);

-- Student rate is kept apart so tutors can never read it (admin-only via RLS).
create table public.class_pricing (
  class_id     uuid primary key references public.classes (id) on delete cascade,
  student_rate numeric(14,2) not null check (student_rate >= 0)
);

-- Enrollments and invoices --------------------------------------------------

create table public.enrollments (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.classes (id),
  student_id uuid not null references public.profiles (id),
  status     public.enrollment_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint enrollments_one_per_student unique (class_id, student_id)
);

create table public.invoices (
  id            uuid primary key default gen_random_uuid(),
  number        bigint generated always as identity unique,
  enrollment_id uuid not null references public.enrollments (id),
  hours         numeric(6,2)  not null check (hours > 0),
  rate_snapshot numeric(14,2) not null check (rate_snapshot >= 0),
  amount        numeric(16,2) generated always as (hours * rate_snapshot) stored,
  status        public.invoice_status not null default 'unpaid',
  paid_at       timestamptz,
  paid_by       uuid references public.profiles (id),
  void_reason   text,
  created_at    timestamptz not null default now(),
  constraint invoices_unpaid_not_paid check (status <> 'unpaid' or (paid_at is null and paid_by is null)),
  constraint invoices_paid_has_payer  check (status <> 'paid' or (paid_at is not null and paid_by is not null)),
  constraint invoices_void_has_reason check (status <> 'void' or length(trim(coalesce(void_reason, ''))) > 0)
);

-- Lessons -------------------------------------------------------------------

create table public.lessons (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references public.classes (id),
  tutor_id      uuid not null references public.profiles (id),
  start_at      timestamptz not null,
  end_at        timestamptz not null,
  status        public.lesson_status not null default 'scheduled',
  cancel_reason text,
  created_at    timestamptz not null default now(),
  constraint lessons_end_after_start   check (end_at > start_at),
  constraint lessons_cancel_has_reason check (status <> 'cancelled' or length(trim(coalesce(cancel_reason, ''))) > 0),
  constraint lessons_no_tutor_overlap  exclude using gist (
    tutor_id with =,
    tstzrange(start_at, end_at) with &&
  ) where (status <> 'cancelled')
);

-- Logbooks ------------------------------------------------------------------

create table public.logbooks (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes (id),
  month       date not null,
  status      public.logbook_status not null default 'draft',
  review_note text,
  created_at  timestamptz not null default now(),
  constraint logbooks_month_is_first_day check (extract(day from month) = 1),
  constraint logbooks_one_per_month unique (class_id, month)
);

create table public.logbook_entries (
  id                    uuid primary key default gen_random_uuid(),
  logbook_id            uuid not null references public.logbooks (id) on delete cascade,
  lesson_id             uuid not null references public.lessons (id),
  topic                 text not null check (length(trim(topic)) > 0),
  activities            text not null check (length(trim(activities)) > 0),
  tutor_observation     text not null check (length(trim(tutor_observation)) > 0),
  future_recommendation text not null check (length(trim(future_recommendation)) > 0),
  created_at            timestamptz not null default now(),
  constraint logbook_entries_one_per_lesson unique (lesson_id)
);

-- Earnings ------------------------------------------------------------------

create table public.tutor_earnings (
  id            uuid primary key default gen_random_uuid(),
  lesson_id     uuid not null references public.lessons (id),
  tutor_id      uuid not null references public.profiles (id),
  hours         numeric(6,2)  not null check (hours > 0),
  rate_snapshot numeric(14,2) not null check (rate_snapshot >= 0),
  amount        numeric(16,2) generated always as (hours * rate_snapshot) stored,
  created_at    timestamptz not null default now(),
  constraint tutor_earnings_once_per_lesson unique (lesson_id)
);

-- Indexes for foreign keys used in joins and RLS.
-- enrollments(class_id), logbooks(class_id) and lessons(tutor_id) are already
-- covered by the unique / exclusion constraints above.
create index classes_tutor_id_idx          on public.classes (tutor_id);
create index enrollments_student_id_idx    on public.enrollments (student_id);
create index invoices_enrollment_id_idx    on public.invoices (enrollment_id);
create index lessons_class_id_start_at_idx on public.lessons (class_id, start_at);
create index logbook_entries_logbook_idx   on public.logbook_entries (logbook_id);
create index tutor_earnings_tutor_id_idx   on public.tutor_earnings (tutor_id);
