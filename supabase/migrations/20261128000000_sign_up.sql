-- Students register themselves.
--
-- Every new auth user gets a profile with the role 'student'. The role is never
-- read from user metadata, because users can write their own metadata. Staff
-- accounts still come from the seed. The full name comes from the sign-up
-- metadata; an empty name fails the profiles constraints, so sign-up fails too.
--
-- seed.sql inserts staff profiles itself in the same statement as the users.
-- This trigger fires after them and skips any id that already has a profile,
-- so seeded admins and tutors keep their roles.

create function private.create_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger create_student_profile
after insert on auth.users
for each row execute function private.create_student_profile();
