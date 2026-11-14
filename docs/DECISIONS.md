# Decisions

The brief left five questions open on purpose. Below is what we picked for each, how the system enforces it, and why. After that come our improvements and what we'd build with another day.

## 1. How the invoice amount is calculated, and how hours are counted

**Invoice amount.** Every class has a package size, for example 12 hours. When a student enrolls, they get one invoice:

> amount = package hours × the class's student rate

The rate is copied onto the invoice (`rate_snapshot`) at that moment. If the admin changes the rate later, the invoice doesn't change.

**Hours used.** Every finished, non-cancelled lesson of the class counts its full length (a 90-minute lesson is 1.5 hours). Counting starts when the student's invoice is paid, because that's when they get access to the schedule.

This is a group class, so we don't track attendance per student. A lesson counts for every paid student, whether they joined or not. The class happens either way, and the tutor is paid either way.

**Hours left** = hours on paid invoices − hours used. It is calculated by a view (`student_hour_balance`) and never stored, so it can't drift.

*Why:* a parent can check it against the schedule with a calculator. Attendance tracking would be fairer to a student who misses a lesson, but it adds a step to every lesson for the tutor. We left it for later.

## 2. What happens to paid students when the admin changes a class

| Change | What happens |
|---|---|
| Student rate | Existing invoices keep the rate they were issued at. The new rate applies to new invoices only. |
| Tutor rate | Applies to logbooks approved from now on. Earnings use the rate at approval time, and the admin sees that amount in the preview before approving. |
| Capacity | Can go up any time. It can't go below the number of students already enrolled (active and pending). The database rejects it. |
| Tutor | The new tutor takes over future scheduled lessons. If any of them clash with the new tutor's schedule, the change is rejected. Past lessons stay with the tutor who taught them (`lessons.tutor_id`), so nobody's earnings move. |

*Why:* a student who has paid should never be charged differently afterwards, and a tutor should never lose money for work already done.

## 3. When a student runs out of hours, or a lesson is cancelled

**Out of hours.** When hours left reaches 0, the student keeps their seat and can still read approved logbooks, but the schedule is hidden until they renew. A renewal is a new invoice for the same package at the current student rate. Hours used never go below zero, and lessons after that point aren't counted until the renewal is paid.

To avoid interruptions, both the admin and the student see an estimate of when the package runs out ("about 3 more lessons, through 24 Nov"), so the renewal can be paid in time.

**Cancelled lesson.** A tutor or admin can cancel a lesson before it starts, with a reason. A cancelled lesson:

- isn't counted against anyone's hours
- doesn't need a logbook entry
- earns the tutor nothing
- frees the time slot, so the overlap check ignores it

A make-up lesson is just a new lesson.

## 4. When the admin finds a problem in a submitted logbook

The admin clicks **Request changes** and writes what needs fixing. The logbook goes to `changes_requested` and becomes editable again for the tutor. Nothing is earned yet. The tutor fixes the entries and submits again. Students can't see the logbook at any point before approval.

Once approved, a logbook is read-only for everyone, admins included. The trigger blocks any update.

*Why:* parents may have already read an approved logbook, so changing it silently would be confusing. Corrections after approval are on the "another day" list.

## 5. How an invoice becomes Paid, and whether that can be undone

- Payment is simulated. Only an admin can mark an invoice paid, and they enter a payment reference (for example a bank transfer note). We record who marked it and when (`paid_by`, `paid_at`).
- Students and tutors can't change invoice status. The database function checks the role.
- There is no "unpay". If an invoice was paid by mistake or refunded, the admin **voids** it with a reason. Voiding is final, and a voided invoice can't be paid or restored.
  - Voiding a paid invoice removes the hours it added.
  - Voiding an unpaid invoice cancels the enrollment and frees the seat.
  - Tutor earnings that were already approved don't change.

*Why:* money records should only move forward. A void with a reason leaves a trail. Flipping the status back to unpaid would hide what happened.

## Our improvements

All three come from problems named in *How the business works*.

### 1. Admin "Needs your attention" and class profitability

**Who it helps:** the admin.

**Problem:** the admin can't easily tell which invoices are unpaid or whether a class is profitable.

**What it does:** the first screen after login shows totals (unpaid invoices, active students, lessons this month, margin to date) and a short list of what blocks someone else: logbooks waiting for review, unpaid invoices, students about to run out of hours. Below it, each class shows what students paid, what the tutor earned, and the margin.

**Why this over other options:** separate report pages would answer the same questions, but the admin would have to go looking. Putting them on the landing page means they get seen every day.

**Left out:** date-range filters and CSV export.

### 2. Hours left with a run-out estimate

**Who it helps:** students, parents and the admin.

**Problem:** nobody knows how many hours a student has left.

**What it does:** students see "4.5 h of 12 h left. Enough for 3 more lessons, through Tue, 24 Nov 2026." The admin sees bought, used and left for every student. The estimate uses the class's upcoming scheduled lessons.

**Why this over other options:** reminders by email or WhatsApp would need a messaging provider set up. Showing the number where both sides already look solves most of the problem with no extra setup.

**Left out:** automatic reminders.

### 3. Tutor earnings page

**Who it helps:** tutors.

**Problem:** tutors ask the admin every month how much they'll be paid.

**What it does:** shows earnings per lesson, the total earned from approved logbooks, and the amount waiting for approval from a submitted logbook. Tutors never see student rates.

**Why this over other options:** it reuses the same calculation as the admin's approval preview, so both sides always see the same number.

**Left out:** tracking when earnings are actually paid out.

## Other choices

- **Seed data follows the brief:** 1 admin, 2 tutors, 3 students and one class with a capacity of 2. The mockups show a second class only as an illustration.
- **Login is by email.** No usernames and no sign-up. Every account comes from the seed.

## With another day

1. **Reminders by WhatsApp or email.** Tell students when an invoice is unpaid or their hours are running low, and tell the admin when a logbook is waiting. This finishes what the run-out estimate started.
2. **Per-lesson attendance.** The tutor ticks who joined, and absent students aren't charged hours for that lesson.
3. **Corrections to approved logbooks.** An admin adds a dated amendment instead of editing, so parents can see what changed and why.
