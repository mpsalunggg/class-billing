-- Triggers: rules that must hold no matter how a row is written
-- (through an RPC, the REST API, or Studio).
--
-- Trigger functions are security definer so their checks read the real data,
-- not just the rows the caller's RLS lets them see. Errors use the same codes
-- as the RPCs (P0001 + a stable message).

-- Logbook entries -----------------------------------------------------------
-- Entries can only change while their logbook is a draft or sent back for
-- changes. That makes approved logbooks read-only and freezes a logbook while
-- the admin reviews it. A new or edited entry must describe a finished,
-- non-cancelled lesson of the same class and WIB month.

create function private.guard_logbook_entry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_logbook public.logbooks;
  v_lesson  public.lessons;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    select * into v_logbook from public.logbooks where id = old.logbook_id;
    if v_logbook.status not in ('draft', 'changes_requested') then
      raise exception 'logbook_locked' using errcode = 'P0001';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;

  select * into v_logbook from public.logbooks where id = new.logbook_id;
  if v_logbook.status not in ('draft', 'changes_requested') then
    raise exception 'logbook_locked' using errcode = 'P0001';
  end if;

  select * into v_lesson from public.lessons where id = new.lesson_id;
  if v_lesson.class_id <> v_logbook.class_id then
    raise exception 'lesson_wrong_class' using errcode = 'P0001';
  end if;
  if private.wib_month(v_lesson.start_at) <> v_logbook.month then
    raise exception 'lesson_wrong_month' using errcode = 'P0001';
  end if;
  if v_lesson.status = 'cancelled' then
    raise exception 'lesson_cancelled' using errcode = 'P0001';
  end if;
  if v_lesson.end_at > now() then
    raise exception 'lesson_not_finished' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger guard_logbook_entry
before insert or update or delete on public.logbook_entries
for each row execute function private.guard_logbook_entry();

-- Logbooks ------------------------------------------------------------------
-- An approved logbook is read-only for everyone, admins included.

create function private.guard_logbook()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = 'approved' then
    raise exception 'logbook_read_only' using errcode = 'P0001';
  end if;

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger guard_logbook
before update or delete on public.logbooks
for each row execute function private.guard_logbook();

-- Lessons -------------------------------------------------------------------
-- A lesson is taught by its class's tutor. It can be changed or cancelled
-- only before it starts, and a cancellation is final.

create function private.guard_lesson()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.classes
    where id = new.class_id and tutor_id = new.tutor_id
  ) then
    raise exception 'lesson_tutor_mismatch' using errcode = 'P0001';
  end if;

  if tg_op = 'INSERT' then
    if new.status <> 'scheduled' then
      raise exception 'lesson_must_be_scheduled' using errcode = 'P0001';
    end if;
    return new;
  end if;

  if old.status = 'cancelled' then
    raise exception 'lesson_cancelled' using errcode = 'P0001';
  end if;
  if old.start_at <= now() then
    raise exception 'lesson_already_started' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger guard_lesson
before insert or update on public.lessons
for each row execute function private.guard_lesson();

-- Classes -------------------------------------------------------------------
-- The assigned tutor must have the tutor role, and capacity can't drop below
-- the students already holding a seat (pending or active).

create function private.guard_class()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.profiles
    where id = new.tutor_id and role = 'tutor'
  ) then
    raise exception 'tutor_role_required' using errcode = 'P0001';
  end if;

  if tg_op = 'UPDATE' and new.capacity < (
    select count(*) from public.enrollments
    where class_id = new.id and status in ('pending', 'active')
  ) then
    raise exception 'capacity_below_enrolled' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger guard_class
before insert or update on public.classes
for each row execute function private.guard_class();

-- When the tutor changes, the new tutor takes over future scheduled lessons.
-- Past lessons stay with whoever taught them, so earnings don't move. If a
-- future lesson clashes with the new tutor's schedule, the whole change is
-- rejected.

create function private.move_future_lessons()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.lessons
  set tutor_id = new.tutor_id
  where class_id = new.id
    and status = 'scheduled'
    and start_at > now();

  return null;
exception
  when exclusion_violation then
    raise exception 'tutor_schedule_clash' using errcode = 'P0001';
end;
$$;

create trigger move_future_lessons
after update of tutor_id on public.classes
for each row
when (old.tutor_id is distinct from new.tutor_id)
execute function private.move_future_lessons();
