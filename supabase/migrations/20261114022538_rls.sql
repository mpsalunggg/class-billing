-- Row level security.
--
-- Every table is closed by default and opened per role:
--   admin    sees everything and manages classes and pricing
--   tutor    sees and works on their own classes only, never student rates
--   student  sees their own seat and invoices; the schedule only while paid
--            with hours left; logbooks only once approved
--
-- Writes that move money or change a status (enrollments, invoices, tutor
-- earnings, logbook status) have no write policy at all. Only the security
-- definer functions in the functions migration can make them.

-- Helpers -------------------------------------------------------------------
-- Security definer so a policy can look at other tables without being
-- filtered by those tables' own policies (and without recursion).

create function private.teaches(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.classes
    where id = p_class_id and tutor_id = (select auth.uid())
  )
$$;

create function private.teaches_student(p_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.classes c on c.id = e.class_id
    where e.student_id = p_student_id
      and e.status in ('pending', 'active')
      and c.tutor_id = (select auth.uid())
  )
$$;

create function private.is_enrolled(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.enrollments
    where class_id = p_class_id
      and student_id = (select auth.uid())
      and status in ('pending', 'active')
  )
$$;

-- Paid at least once: approved logbooks stay readable even at 0 hours.
create function private.has_paid(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.invoices i on i.enrollment_id = e.id
    where e.class_id = p_class_id
      and e.student_id = (select auth.uid())
      and i.status = 'paid'
  )
$$;

-- Paid and still has hours: the schedule is visible (DECISIONS #3).
create function private.has_schedule_access(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.student_hour_balance b
    where b.class_id = p_class_id
      and b.student_id = (select auth.uid())
      and b.hours_bought > 0
      and b.hours_left > 0
  )
$$;

-- Enable RLS ----------------------------------------------------------------

alter table public.profiles        enable row level security;
alter table public.classes         enable row level security;
alter table public.class_pricing   enable row level security;
alter table public.enrollments     enable row level security;
alter table public.invoices        enable row level security;
alter table public.lessons         enable row level security;
alter table public.logbooks        enable row level security;
alter table public.logbook_entries enable row level security;
alter table public.tutor_earnings  enable row level security;

revoke all on
  public.profiles, public.classes, public.class_pricing, public.enrollments,
  public.invoices, public.lessons, public.logbooks, public.logbook_entries,
  public.tutor_earnings
from anon;

-- profiles ------------------------------------------------------------------
-- Staff names (admins, tutors) are visible to everyone signed in: students see
-- their tutor and who marked an invoice paid. Student profiles are visible to
-- themselves, admins and their tutors.

create policy "profiles: read" on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or role in ('admin', 'tutor')
  or private.is_admin()
  or private.teaches_student(id)
);

-- classes -------------------------------------------------------------------

create policy "classes: read" on public.classes
for select to authenticated
using (
  private.is_admin()
  or tutor_id = (select auth.uid())
  or private.is_enrolled(id)
);

create policy "classes: admin writes" on public.classes
for all to authenticated
using (private.is_admin())
with check (private.is_admin());

-- class_pricing (admin only: tutors never see student rates) ----------------

create policy "class_pricing: admin only" on public.class_pricing
for all to authenticated
using (private.is_admin())
with check (private.is_admin());

-- enrollments (writes only through enroll_in_class / invoice functions) -----

create policy "enrollments: read" on public.enrollments
for select to authenticated
using (
  private.is_admin()
  or student_id = (select auth.uid())
  or private.teaches(class_id)
);

-- invoices (writes only through invoice functions; tutors can't read) -------

create policy "invoices: read" on public.invoices
for select to authenticated
using (
  private.is_admin()
  or exists (
    select 1 from public.enrollments e
    where e.id = enrollment_id and e.student_id = (select auth.uid())
  )
);

-- lessons -------------------------------------------------------------------
-- Tutors schedule and cancel their own lessons; admins may cancel too. The
-- lessons trigger decides what an update may change.

create policy "lessons: read" on public.lessons
for select to authenticated
using (
  private.is_admin()
  or private.teaches(class_id)
  or private.has_schedule_access(class_id)
);

create policy "lessons: tutor schedules" on public.lessons
for insert to authenticated
with check (
  private.teaches(class_id)
  and tutor_id = (select auth.uid())
);

create policy "lessons: tutor or admin updates" on public.lessons
for update to authenticated
using (private.is_admin() or private.teaches(class_id))
with check (private.is_admin() or private.teaches(class_id));

-- logbooks (status changes only through submit / review functions) ----------

create policy "logbooks: read" on public.logbooks
for select to authenticated
using (
  private.is_admin()
  or private.teaches(class_id)
  or (status = 'approved' and private.has_paid(class_id))
);

create policy "logbooks: tutor opens a draft" on public.logbooks
for insert to authenticated
with check (
  private.teaches(class_id)
  and status = 'draft'
);

-- logbook_entries -----------------------------------------------------------
-- Tutors write entries for their classes; the entries trigger decides when.

create policy "logbook_entries: read" on public.logbook_entries
for select to authenticated
using (
  exists (
    select 1 from public.logbooks lb
    where lb.id = logbook_id
      and (
        private.is_admin()
        or private.teaches(lb.class_id)
        or (lb.status = 'approved' and private.has_paid(lb.class_id))
      )
  )
);

create policy "logbook_entries: tutor writes" on public.logbook_entries
for all to authenticated
using (
  exists (
    select 1 from public.logbooks lb
    where lb.id = logbook_id and private.teaches(lb.class_id)
  )
)
with check (
  exists (
    select 1 from public.logbooks lb
    where lb.id = logbook_id and private.teaches(lb.class_id)
  )
);

-- tutor_earnings (written only by approve_logbook) --------------------------

create policy "tutor_earnings: read" on public.tutor_earnings
for select to authenticated
using (
  private.is_admin()
  or tutor_id = (select auth.uid())
);
