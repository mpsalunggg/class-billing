-- Business functions (RPC).
--
-- Every write that moves money or changes a status goes through one of these
-- functions. Each one checks the caller's role first, locks the rows it
-- depends on, and raises a stable error code as the message (for example
-- `class_full`) that the API maps to a status and a friendly text.
--   42501  forbidden
--   P0002  not found
--   P0001  business rule broken

-- Helper --------------------------------------------------------------------

create function private.require_role(variadic allowed public.app_role[])
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if private.app_role() is null or not (private.app_role() = any (allowed)) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end;
$$;

-- Enrollment ----------------------------------------------------------------

-- Student enrolls and gets an invoice for one package.
-- The class row is locked so two students can't take the last seat at once.
create function public.enroll_in_class(p_class_id uuid)
returns public.invoices
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class      public.classes;
  v_enrollment public.enrollments;
  v_taken      int;
  v_rate       numeric;
  v_invoice    public.invoices;
begin
  perform private.require_role('student');

  select * into v_class from public.classes where id = p_class_id for update;
  if not found then
    raise exception 'class_not_found' using errcode = 'P0002';
  end if;

  select * into v_enrollment
  from public.enrollments
  where class_id = p_class_id and student_id = auth.uid();

  if v_enrollment.id is not null and v_enrollment.status <> 'cancelled' then
    raise exception 'already_enrolled' using errcode = 'P0001';
  end if;

  select count(*) into v_taken
  from public.enrollments
  where class_id = p_class_id and status in ('pending', 'active');

  if v_taken >= v_class.capacity then
    raise exception 'class_full' using errcode = 'P0001';
  end if;

  if v_enrollment.id is null then
    insert into public.enrollments (class_id, student_id)
    values (p_class_id, auth.uid())
    returning * into v_enrollment;
  else
    -- Re-enrolling after a cancelled enrollment reuses the same row.
    update public.enrollments set status = 'pending'
    where id = v_enrollment.id
    returning * into v_enrollment;
  end if;

  select student_rate into v_rate from public.class_pricing where class_id = p_class_id;

  insert into public.invoices (enrollment_id, hours, rate_snapshot)
  values (v_enrollment.id, v_class.package_hours, v_rate)
  returning * into v_invoice;

  return v_invoice;
end;
$$;

-- Invoices ------------------------------------------------------------------

-- Payment is simulated: an admin confirms it. This gives the student access.
create function public.mark_invoice_paid(p_invoice_id uuid)
returns public.invoices
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invoice public.invoices;
begin
  perform private.require_role('admin');

  select * into v_invoice from public.invoices where id = p_invoice_id for update;
  if not found then
    raise exception 'invoice_not_found' using errcode = 'P0002';
  end if;
  if v_invoice.status <> 'unpaid' then
    raise exception 'invoice_not_unpaid' using errcode = 'P0001';
  end if;

  update public.invoices
  set status = 'paid', paid_at = now(), paid_by = auth.uid()
  where id = p_invoice_id
  returning * into v_invoice;

  update public.enrollments set status = 'active' where id = v_invoice.enrollment_id;

  return v_invoice;
end;
$$;

-- There is no "unpay". A wrong or refunded invoice is voided with a reason.
-- When an enrollment has no unpaid or paid invoice left, it is cancelled and
-- the seat is freed. Approved tutor earnings are never touched.
create function public.void_invoice(p_invoice_id uuid, p_reason text)
returns public.invoices
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invoice public.invoices;
begin
  perform private.require_role('admin');

  if length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'reason_required' using errcode = 'P0001';
  end if;

  select * into v_invoice from public.invoices where id = p_invoice_id for update;
  if not found then
    raise exception 'invoice_not_found' using errcode = 'P0002';
  end if;
  if v_invoice.status = 'void' then
    raise exception 'invoice_already_void' using errcode = 'P0001';
  end if;

  update public.invoices
  set status = 'void', void_reason = trim(p_reason)
  where id = p_invoice_id
  returning * into v_invoice;

  if not exists (
    select 1 from public.invoices
    where enrollment_id = v_invoice.enrollment_id and status in ('unpaid', 'paid')
  ) then
    update public.enrollments set status = 'cancelled' where id = v_invoice.enrollment_id;
  end if;

  return v_invoice;
end;
$$;

-- A new package for a student who is running out of hours, at today's
-- package size and student rate.
create function public.create_renewal_invoice(p_enrollment_id uuid)
returns public.invoices
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_enrollment public.enrollments;
  v_hours      numeric;
  v_rate       numeric;
  v_invoice    public.invoices;
begin
  perform private.require_role('admin');

  select * into v_enrollment from public.enrollments where id = p_enrollment_id for update;
  if not found then
    raise exception 'enrollment_not_found' using errcode = 'P0002';
  end if;
  if v_enrollment.status <> 'active' then
    raise exception 'enrollment_not_active' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from public.invoices
    where enrollment_id = p_enrollment_id and status = 'unpaid'
  ) then
    raise exception 'unpaid_invoice_exists' using errcode = 'P0001';
  end if;

  select c.package_hours, cp.student_rate into v_hours, v_rate
  from public.classes c
  join public.class_pricing cp on cp.class_id = c.id
  where c.id = v_enrollment.class_id;

  insert into public.invoices (enrollment_id, hours, rate_snapshot)
  values (p_enrollment_id, v_hours, v_rate)
  returning * into v_invoice;

  return v_invoice;
end;
$$;

-- Logbooks ------------------------------------------------------------------

-- The tutor submits a month once it has ended and every finished lesson has
-- an entry.
create function public.submit_logbook(p_logbook_id uuid)
returns public.logbooks
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_logbook public.logbooks;
begin
  perform private.require_role('tutor');

  select * into v_logbook from public.logbooks where id = p_logbook_id for update;
  if not found then
    raise exception 'logbook_not_found' using errcode = 'P0002';
  end if;
  if not exists (
    select 1 from public.classes
    where id = v_logbook.class_id and tutor_id = auth.uid()
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_logbook.status not in ('draft', 'changes_requested') then
    raise exception 'logbook_not_editable' using errcode = 'P0001';
  end if;
  if private.wib_month(now()) <= v_logbook.month then
    raise exception 'month_not_finished' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.logbook_entries where logbook_id = p_logbook_id) then
    raise exception 'logbook_empty' using errcode = 'P0001';
  end if;
  if exists (
    select 1
    from public.lessons l
    where l.class_id = v_logbook.class_id
      and l.status = 'scheduled'
      and l.end_at <= now()
      and private.wib_month(l.start_at) = v_logbook.month
      and not exists (select 1 from public.logbook_entries e where e.lesson_id = l.id)
  ) then
    raise exception 'missing_entries' using errcode = 'P0001';
  end if;

  update public.logbooks set status = 'submitted'
  where id = p_logbook_id
  returning * into v_logbook;

  return v_logbook;
end;
$$;

-- The admin sends a submitted logbook back to the tutor with a note.
-- Nothing is earned until it is approved.
create function public.request_changes(p_logbook_id uuid, p_note text)
returns public.logbooks
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_logbook public.logbooks;
begin
  perform private.require_role('admin');

  if length(trim(coalesce(p_note, ''))) = 0 then
    raise exception 'note_required' using errcode = 'P0001';
  end if;

  select * into v_logbook from public.logbooks where id = p_logbook_id for update;
  if not found then
    raise exception 'logbook_not_found' using errcode = 'P0002';
  end if;
  if v_logbook.status <> 'submitted' then
    raise exception 'logbook_not_submitted' using errcode = 'P0001';
  end if;

  update public.logbooks
  set status = 'changes_requested', review_note = trim(p_note)
  where id = p_logbook_id
  returning * into v_logbook;

  return v_logbook;
end;
$$;

-- Approving locks the logbook and records the tutor's earnings: one row per
-- lesson at today's tutor rate. Approving again changes nothing, and the
-- unique lesson_id means a lesson can never be paid twice.
create function public.approve_logbook(p_logbook_id uuid)
returns public.logbooks
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_logbook public.logbooks;
begin
  perform private.require_role('admin');

  select * into v_logbook from public.logbooks where id = p_logbook_id for update;
  if not found then
    raise exception 'logbook_not_found' using errcode = 'P0002';
  end if;
  if v_logbook.status = 'approved' then
    return v_logbook;
  end if;
  if v_logbook.status <> 'submitted' then
    raise exception 'logbook_not_submitted' using errcode = 'P0001';
  end if;

  update public.logbooks set status = 'approved'
  where id = p_logbook_id
  returning * into v_logbook;

  insert into public.tutor_earnings (lesson_id, tutor_id, hours, rate_snapshot)
  select
    l.id,
    l.tutor_id,
    round(extract(epoch from l.end_at - l.start_at) / 3600.0, 2),
    c.tutor_rate
  from public.logbook_entries e
  join public.lessons l on l.id = e.lesson_id
  join public.classes c on c.id = l.class_id
  where e.logbook_id = p_logbook_id
  on conflict (lesson_id) do nothing;

  return v_logbook;
end;
$$;

-- Access --------------------------------------------------------------------

revoke execute on function
  public.enroll_in_class(uuid),
  public.mark_invoice_paid(uuid),
  public.void_invoice(uuid, text),
  public.create_renewal_invoice(uuid),
  public.submit_logbook(uuid),
  public.request_changes(uuid, text),
  public.approve_logbook(uuid)
from public, anon;

grant execute on function
  public.enroll_in_class(uuid),
  public.mark_invoice_paid(uuid),
  public.void_invoice(uuid, text),
  public.create_renewal_invoice(uuid),
  public.submit_logbook(uuid),
  public.request_changes(uuid, text),
  public.approve_logbook(uuid)
to authenticated;
