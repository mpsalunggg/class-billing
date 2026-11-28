-- Seed data, exactly as the brief asks: 1 admin, 2 tutors, 3 students and one
-- class with a capacity of 2. Every account uses the password `password123`.
-- Local development only.

-- Accounts ------------------------------------------------------------------
-- Inserted straight into Supabase Auth. Passwords are bcrypt-hashed, emails
-- are confirmed, and the token columns are empty strings (not null) because
-- Supabase Auth expects them when it reads a user.

with accounts (id, email, full_name, role) as (
  values
    ('00000000-0000-0000-0000-00000000a001'::uuid, 'admin@stargeneration.test',    'Nadia Putri',    'admin'::public.app_role),
    ('00000000-0000-0000-0000-00000000b001'::uuid, 'tutor1@stargeneration.test',   'Budi Santoso',   'tutor'),
    ('00000000-0000-0000-0000-00000000b002'::uuid, 'tutor2@stargeneration.test',   'Sari Wulandari', 'tutor'),
    ('00000000-0000-0000-0000-00000000c001'::uuid, 'student1@stargeneration.test', 'Ayu Lestari',    'student'),
    ('00000000-0000-0000-0000-00000000c002'::uuid, 'student2@stargeneration.test', 'Rizky Pratama',  'student'),
    ('00000000-0000-0000-0000-00000000c003'::uuid, 'student3@stargeneration.test', 'Dewi Anggraini', 'student')
),
users as (
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  )
  select
    '00000000-0000-0000-0000-000000000000', a.id, 'authenticated', 'authenticated', a.email,
    extensions.crypt('password123', extensions.gen_salt('bf')), now(),
    '{"provider": "email", "providers": ["email"]}', jsonb_build_object('full_name', a.full_name), now(), now(),
    '', '', '', ''
  from accounts a
  returning id
),
identities as (
  insert into auth.identities (
    id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at
  )
  select
    gen_random_uuid(), a.id, a.id::text, 'email',
    jsonb_build_object('sub', a.id::text, 'email', a.email, 'email_verified', true),
    now(), now(), now()
  from accounts a
  join users u on u.id = a.id
  returning user_id
)
insert into public.profiles (id, email, full_name, role)
select a.id, a.email, a.full_name, a.role
from accounts a
join identities i on i.user_id = a.id;

-- Class ---------------------------------------------------------------------

insert into public.classes (id, name, capacity, tutor_id, tutor_rate, package_hours)
values (
  '00000000-0000-0000-0000-00000000f001',
  'English Conversation Group A',
  2,
  '00000000-0000-0000-0000-00000000b001',  -- Budi Santoso
  100000,
  12
);

insert into public.class_pricing (class_id, student_rate)
values ('00000000-0000-0000-0000-00000000f001', 150000);
