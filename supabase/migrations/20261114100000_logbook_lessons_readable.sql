-- Approved logbooks stay readable at 0 hours (DECISIONS #3).
--
-- A logbook entry is shown with its lesson's date and time. At 0 hours the
-- "lessons: read" policy hides the schedule, which also hid the lessons behind
-- the entries, so an approved logbook opened empty. Students who have paid may
-- read the lessons described in an approved logbook of their class. Upcoming
-- lessons have no approved entry, so the schedule itself stays hidden.

create function private.in_approved_logbook(p_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.logbook_entries e
    join public.logbooks lb on lb.id = e.logbook_id
    where e.lesson_id = p_lesson_id
      and lb.status = 'approved'
  )
$$;

create policy "lessons: read lessons of approved logbooks" on public.lessons
for select to authenticated
using (
  private.has_paid(class_id)
  and private.in_approved_logbook(id)
);
