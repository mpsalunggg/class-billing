-- Helpers and derived views.
--
-- Helpers live in the `private` schema, which PostgREST does not expose, so
-- clients can't call them directly while views, functions and RLS can.
--
-- The views run with the owner's rights and filter their own rows to the
-- caller. They can't use `security_invoker`: student_hour_balance must keep
-- counting lessons a student can no longer see (at 0 hours RLS hides the
-- schedule), otherwise the balance would jump back up.

-- Helpers -------------------------------------------------------------------

create schema if not exists private;
grant usage on schema private to authenticated;

-- First day of the month a timestamp falls in, in WIB (UTC+7).
create function private.wib_month(ts timestamptz)
returns date
language sql
immutable
set search_path = ''
as $$
  select date_trunc('month', ts at time zone 'Asia/Jakarta')::date
$$;

-- Role of the signed-in user, read from profiles (never from user metadata).
create function private.app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

create function private.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(private.app_role() = 'admin', false)
$$;

-- student_hour_balance ------------------------------------------------------
-- One row per enrollment: hours bought on paid invoices, hours used, hours left.
-- A finished, non-cancelled lesson counts from the first payment onwards, and
-- only up to the hours paid before it started minus hours already used. So the
-- balance never goes below zero, and lessons in a gap before a renewal is paid
-- are not charged afterwards.

create view public.student_hour_balance as
with recursive
paid as (
  select enrollment_id, hours, paid_at
  from public.invoices
  where status = 'paid'
),
billable as (
  select
    e.id as enrollment_id,
    row_number() over (partition by e.id order by l.start_at, l.id) as n,
    extract(epoch from l.end_at - l.start_at) / 3600.0 as lesson_hours,
    (
      select coalesce(sum(p.hours), 0)
      from paid p
      where p.enrollment_id = e.id and p.paid_at <= l.start_at
    ) as paid_before
  from public.enrollments e
  join public.lessons l on l.class_id = e.class_id
  where l.status = 'scheduled'
    and l.end_at <= now()
    and l.start_at >= (select min(p.paid_at) from paid p where p.enrollment_id = e.id)
),
usage as (
  select enrollment_id, n,
         least(lesson_hours, greatest(paid_before, 0)) as used
  from billable
  where n = 1
  union all
  select b.enrollment_id, b.n,
         u.used + least(b.lesson_hours, greatest(b.paid_before - u.used, 0))
  from usage u
  join billable b on b.enrollment_id = u.enrollment_id and b.n = u.n + 1
),
totals as (
  select
    e.id as enrollment_id,
    e.class_id,
    e.student_id,
    coalesce((select sum(p.hours) from paid p where p.enrollment_id = e.id), 0) as hours_bought,
    coalesce((select max(u.used) from usage u where u.enrollment_id = e.id), 0) as hours_used
  from public.enrollments e
)
select
  t.enrollment_id,
  t.class_id,
  t.student_id,
  t.hours_bought,
  round(t.hours_used, 2) as hours_used,
  round(greatest(t.hours_bought - t.hours_used, 0), 2) as hours_left
from totals t
where private.is_admin()
   or t.student_id = (select auth.uid())
   or exists (
     select 1 from public.classes c
     where c.id = t.class_id and c.tutor_id = (select auth.uid())
   );

-- class_financials (admin only) ---------------------------------------------
-- What students paid minus what the tutor earned, per class.

create view public.class_financials as
with figures as (
  select
    c.id as class_id,
    c.name,
    coalesce((
      select sum(i.amount)
      from public.invoices i
      join public.enrollments e on e.id = i.enrollment_id
      where e.class_id = c.id and i.status = 'paid'
    ), 0) as paid_in,
    coalesce((
      select sum(te.amount)
      from public.tutor_earnings te
      join public.lessons l on l.id = te.lesson_id
      where l.class_id = c.id
    ), 0) as tutor_earned
  from public.classes c
)
select class_id, name, paid_in, tutor_earned, paid_in - tutor_earned as margin
from figures
where private.is_admin();

-- class_catalogue (admins and students) -------------------------------------
-- What a student needs before enrolling. A view, not a table: nothing is
-- stored. Exposes the package price only, never the tutor rate, and returns
-- nothing to tutors so they can't work out the student rate.

create view public.class_catalogue as
select
  c.id as class_id,
  c.name,
  t.full_name as tutor_name,
  c.capacity,
  c.capacity - (
    select count(*)
    from public.enrollments e
    where e.class_id = c.id and e.status in ('pending', 'active')
  ) as seats_left,
  c.package_hours,
  (c.package_hours * cp.student_rate)::numeric(16,2) as package_price
from public.classes c
join public.profiles t       on t.id = c.tutor_id
join public.class_pricing cp on cp.class_id = c.id
where private.app_role() in ('admin', 'student');

-- Access --------------------------------------------------------------------

revoke all on public.student_hour_balance, public.class_financials, public.class_catalogue from anon;
grant select on public.student_hour_balance, public.class_financials, public.class_catalogue to authenticated;
