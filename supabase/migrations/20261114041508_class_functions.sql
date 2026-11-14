-- Admin class management and student emails.
--
-- A class and its price live in two tables (so tutors can never read the
-- student rate). Creating or editing both through one function keeps them in
-- one transaction. The class triggers still check the tutor role, capacity
-- and schedule clashes.

-- Emails --------------------------------------------------------------------
-- auth.users isn't readable through the API, and the admin's student list
-- needs emails. Accounts only come from the seed, so the copy can't drift.

alter table public.profiles add column email text;

update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id;

alter table public.profiles
  alter column email set not null,
  add constraint profiles_email_key unique (email);

-- create_class --------------------------------------------------------------

create function public.create_class(
  p_name text,
  p_tutor_id uuid,
  p_capacity int,
  p_package_hours numeric,
  p_student_rate numeric,
  p_tutor_rate numeric
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class_id uuid;
begin
  perform private.require_role('admin');

  insert into public.classes (name, tutor_id, capacity, package_hours, tutor_rate)
  values (trim(p_name), p_tutor_id, p_capacity, p_package_hours, p_tutor_rate)
  returning id into v_class_id;

  insert into public.class_pricing (class_id, student_rate)
  values (v_class_id, p_student_rate);

  return v_class_id;
end;
$$;

-- update_class --------------------------------------------------------------
-- Null arguments leave a field unchanged, so the API can send only what changed.

create function public.update_class(
  p_class_id uuid,
  p_name text default null,
  p_tutor_id uuid default null,
  p_capacity int default null,
  p_package_hours numeric default null,
  p_student_rate numeric default null,
  p_tutor_rate numeric default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_role('admin');

  update public.classes
  set name          = coalesce(trim(p_name), name),
      tutor_id      = coalesce(p_tutor_id, tutor_id),
      capacity      = coalesce(p_capacity, capacity),
      package_hours = coalesce(p_package_hours, package_hours),
      tutor_rate    = coalesce(p_tutor_rate, tutor_rate)
  where id = p_class_id;

  if not found then
    raise exception 'class_not_found' using errcode = 'P0002';
  end if;

  if p_student_rate is not null then
    update public.class_pricing
    set student_rate = p_student_rate
    where class_id = p_class_id;
  end if;

  return p_class_id;
end;
$$;

revoke execute on function
  public.create_class(text, uuid, int, numeric, numeric, numeric),
  public.update_class(uuid, text, uuid, int, numeric, numeric, numeric)
from public, anon;

grant execute on function
  public.create_class(text, uuid, int, numeric, numeric, numeric),
  public.update_class(uuid, text, uuid, int, numeric, numeric, numeric)
to authenticated;
