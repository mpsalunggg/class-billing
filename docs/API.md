# API contract

The REST API the frontend talks to. It is served by NestJS (`backend/`) and backed by the database rules described in [ARCHITECTURE.md](ARCHITECTURE.md). Sign-in itself goes to Supabase Auth, not to this API.

## Conventions

### Base URL and auth

- Base URL: `http://localhost:3000/api`
- Requests and responses are JSON.
- The frontend signs in with Supabase (`supabase.auth.signInWithPassword`) and sends the access token on every call:
  ```http
  Authorization: Bearer <access_token>
  ```

  A missing or expired token returns `401 unauthorized`. The API calls the database with this same token, so row-level security always applies.

### Response envelope

A success has `data`; paginated lists also have `meta` (see [Pagination](#pagination)). An error has `error` only.

```jsonc
// success
{ "data": { ... } }      // or an array

// success, paginated list
{ "data": [ ... ], "meta": { "page": 1, "pageSize": 20, "total": 57, "totalPages": 3 } }

// error
{
  "error": {
    "code": "class_full",
    "message": "This class is full.",
    "details": { "reason": "Required" }   // only for validation_failed
  }
}
```

The frontend switches on `error.code`. `message` is a default English text that can be shown as is.

### Types

| Kind | Format | Example |
|---|---|---|
| IDs | UUID-shaped string; a malformed id returns `400 validation_failed` | `"6f1c…"` |
| Money | number, whole rupiah | `1800000` |
| Hours | number | `1.5` |
| Timestamps | ISO 8601. Responses are UTC (`Z`); requests may use `+07:00` | `"2026-11-03T09:00:00Z"` |
| Month | `YYYY-MM`, in WIB | `"2026-11"` |
| Invoice number | `INV-` + 4 digits | `"INV-0002"` |
| Field names | camelCase | `packageHours` |

Formatting for display (Rp, WIB, "1.5 h") is the frontend's job.

### Pagination

Lists that grow without limit are paginated: [`GET /invoices`](#get-invoices), [`GET /invoices/mine`](#get-invoicesmine), [`GET /students`](#get-students) and [`GET /logbooks`](#get-logbooks).

| Query | Values |
|---|---|
| `page` | optional, whole number ≥ 1, default `1` |
| `pageSize` | optional, whole number 1–100, default `20` |

They combine with the endpoint's own filters (`?status=unpaid&page=2`). A value out of range returns `400 validation_failed` with the field in `details`.

```json
{
  "data": [ ... ],
  "meta": { "page": 2, "pageSize": 20, "total": 57, "totalPages": 3 }
}
```

- `total` counts every row matching the filters, not just this page. `totalPages` is `0` when there are none.
- A page past the end returns `"data": []` with the real `total`, so the client can step back.
- Each endpoint has a fixed sort order (stated on the endpoint), with a tie-breaker so rows never repeat or go missing between pages.

Not paginated, on purpose:

| Endpoint | Why |
|---|---|
| `/classes`, `/classes/catalogue`, `/tutors`, `/enrollments/mine` | Short reference lists, used whole in pickers and cards |
| `/lessons` | Already bounded: callers filter by `month`, and students only see classes they've paid for |
| `/earnings` | Its totals cover every lesson, so it is one summary, not a list of pages |
| `/dashboard` | A fixed summary |

### Status codes

| Status | When |
|---|---|
| `200` | Read or action succeeded |
| `201` | Something was created |
| `400` | Request body or query is invalid |
| `401` | Not signed in |
| `403` | Signed in, but this role can't do it |
| `404` | Not found, or not visible to this user |
| `409` | A business rule blocks the action (state conflict) |

### Error codes

| Code | Status | Default message |
|---|---|---|
| `unauthorized` | 401 | Please sign in again. |
| `forbidden` | 403 | You don't have access to this. |
| `validation_failed` | 400 | Some fields are invalid. (see `details`) |
| `reason_required` | 400 | Please give a reason. (database guard; the API checks the body first and returns `validation_failed`) |
| `note_required` | 400 | Please say what needs fixing. (database guard, as above) |
| `class_not_found` | 404 | Class not found. |
| `enrollment_not_found` | 404 | Enrollment not found. |
| `invoice_not_found` | 404 | Invoice not found. |
| `lesson_not_found` | 404 | Lesson not found. |
| `logbook_not_found` | 404 | Logbook not found. |
| `class_full` | 409 | This class is full. |
| `already_enrolled` | 409 | You're already enrolled in this class. |
| `capacity_below_enrolled` | 409 | Capacity can't be lower than the students already enrolled. |
| `tutor_role_required` | 409 | The assigned person must be a tutor. |
| `tutor_schedule_clash` | 409 | The new tutor already teaches at the time of an upcoming lesson. |
| `invoice_not_unpaid` | 409 | Only unpaid invoices can be marked paid. |
| `invoice_already_void` | 409 | This invoice is already void. |
| `enrollment_not_active` | 409 | Renewals are only for students who have paid. |
| `unpaid_invoice_exists` | 409 | This student already has an unpaid invoice. |
| `lesson_overlap` | 409 | You already teach at this time. |
| `lesson_tutor_mismatch` | 409 | Only the class's tutor can schedule its lessons. |
| `lesson_must_be_scheduled` | 409 | A new lesson must be scheduled, not cancelled. |
| `lesson_already_started` | 409 | This lesson has already started and can't be changed. |
| `lesson_cancelled` | 409 | This lesson was cancelled. |
| `lesson_not_finished` | 409 | You can write an entry once the lesson has ended. |
| `lesson_wrong_class` | 409 | This lesson belongs to another class. |
| `lesson_wrong_month` | 409 | This lesson belongs to another month's logbook. |
| `logbook_locked` | 409 | This logbook can't be edited right now. |
| `logbook_read_only` | 409 | Approved logbooks are read-only. |
| `logbook_not_editable` | 409 | Only draft logbooks or ones sent back can be submitted. |
| `logbook_not_submitted` | 409 | Only submitted logbooks can be reviewed. |
| `logbook_empty` | 409 | Add at least one entry before submitting. |
| `missing_entries` | 409 | Every finished lesson this month needs an entry. |
| `month_not_finished` | 409 | You can submit once the month has ended. |
| `conflict` | 409 | This already exists. |

`lesson_overlap`, `conflict` and `lesson_not_found` come from the API mapping a constraint or an empty result. All other codes are raised by the database as is.

---

## Endpoints

| | Method | Path | Roles |
|---|---|---|---|
| **Health** | `GET` | [`/health`](#get-health) | public |
| **Auth** | `GET` | [`/me`](#get-me) | all |
| **Dashboard** | `GET` | [`/dashboard`](#get-dashboard) | admin |
| **Classes** | `GET` | [`/classes/catalogue`](#get-classescatalogue) | student, admin |
| | `GET` | [`/classes`](#get-classes) | admin, tutor |
| | `GET` | [`/classes/:id`](#get-classesid) | admin, tutor, student |
| | `POST` | [`/classes`](#post-classes) | admin |
| | `PATCH` | [`/classes/:id`](#patch-classesid) | admin |
| | `GET` | [`/tutors`](#get-tutors) | admin |
| **Enrollments** | `POST` | [`/enrollments`](#post-enrollments) | student |
| | `GET` | [`/enrollments/mine`](#get-enrollmentsmine) | student |
| | `GET` | [`/students`](#get-students) | admin |
| | `POST` | [`/enrollments/:id/renew`](#post-enrollmentsidrenew) | admin |
| **Invoices** | `GET` | [`/invoices`](#get-invoices) | admin |
| | `GET` | [`/invoices/mine`](#get-invoicesmine) | student |
| | `POST` | [`/invoices/:id/mark-paid`](#post-invoicesidmark-paid) | admin |
| | `POST` | [`/invoices/:id/void`](#post-invoicesidvoid) | admin |
| **Lessons** | `GET` | [`/lessons`](#get-lessons) | admin, tutor, student |
| | `POST` | [`/lessons`](#post-lessons) | tutor |
| | `POST` | [`/lessons/:id/cancel`](#post-lessonsidcancel) | tutor, admin |
| **Logbooks** | `GET` | [`/logbooks`](#get-logbooks) | admin, tutor, student |
| | `GET` | [`/logbooks/:id`](#get-logbooksid) | admin, tutor, student |
| | `POST` | [`/logbooks`](#post-logbooks) | tutor |
| | `PUT` | [`/logbooks/:id/entries/:lessonId`](#put-logbooksidentrieslessonid) | tutor |
| | `DELETE` | [`/logbooks/:id/entries/:lessonId`](#delete-logbooksidentrieslessonid) | tutor |
| | `POST` | [`/logbooks/:id/submit`](#post-logbooksidsubmit) | tutor |
| | `GET` | [`/logbooks/:id/preview`](#get-logbooksidpreview) | admin |
| | `POST` | [`/logbooks/:id/request-changes`](#post-logbooksidrequest-changes) | admin |
| | `POST` | [`/logbooks/:id/approve`](#post-logbooksidapprove) | admin |
| **Earnings** | `GET` | [`/earnings`](#get-earnings) | tutor, admin |
---

## Health

### `GET /health`

**Public.** For uptime checks; needs no token.

```json
{ "data": { "status": "ok" } }
```

---

## Auth

### `GET /me`

The signed-in user. The frontend uses `role` to pick the layout.

```json
{
  "data": {
    "id": "a1…",
    "email": "admin@stargeneration.test",
    "fullName": "Nadia Putri",
    "role": "admin"
  }
}
```

---

## Dashboard

### `GET /dashboard`

**Admin.** Everything on the admin landing page in one call.

```json
{
  "data": {
    "month": "2026-11",
    "stats": {
      "unpaidInvoices": { "count": 1, "amount": 1800000, "oldestDays": 2 },
      "students": { "active": 1, "pending": 1, "seats": 2 },
      "lessonsThisMonth": { "done": 4, "total": 7, "hoursTaught": 6 },
      "marginToDate": 600000
    },
    "attention": [
      { "type": "logbook_submitted", "logbookId": "l1…", "className": "English Conversation Group A", "tutorName": "Budi Santoso", "month": "2026-10" },
      { "type": "invoice_unpaid", "invoiceId": "i2…", "number": "INV-0002", "studentName": "Rizky Pratama", "amount": 1800000, "issuedAt": "2026-11-11T03:00:00Z" },
      { "type": "hours_low", "enrollmentId": "e1…", "studentName": "Ayu Lestari", "hoursLeft": 4.5, "runsOutOn": "2026-11-24" }
    ],
    "classes": [
      { "classId": "f1…", "name": "English Conversation Group A", "tutorName": "Budi Santoso", "paidIn": 1800000, "tutorEarned": 1200000, "margin": 600000 }
    ]
  }
}
```

`attention` is sorted by what blocks someone else: submitted logbooks, then unpaid invoices, then students running low. `hours_low` appears when the scheduled lessons ahead would use up the hours left; `runsOutOn` is the WIB date of the last lesson those hours cover, or `null` when the student has no hours left.

---

## Classes

### `GET /classes/catalogue`

**Student, admin.** Classes a student can enroll in. Shows the package price, never the tutor rate.

```json
{
  "data": [
    {
      "id": "f1…",
      "name": "English Conversation Group A",
      "tutorName": "Budi Santoso",
      "capacity": 2,
      "seatsLeft": 0,
      "packageHours": 12,
      "packagePrice": 1800000
    }
  ]
}
```

### `GET /classes`

**Admin:** every class with both rates. **Tutor:** only their own classes, without the student rate.

```jsonc
// admin
{
  "data": [
    {
      "id": "f1…",
      "name": "English Conversation Group A",
      "tutor": { "id": "b1…", "fullName": "Budi Santoso" },
      "capacity": 2,
      "seatsTaken": 2,
      "packageHours": 12,
      "studentRate": 150000,
      "tutorRate": 100000,
      "marginPerHour": 50000
    }
  ]
}

// tutor: same, without studentRate and marginPerHour
```

### `GET /classes/:id`

One class, same shape as in `GET /classes` for admins and tutors. A student gets the catalogue shape, and only for a class they're enrolled in. Otherwise `404 class_not_found`.

### `POST /classes`

**Admin.** Creates a class and its pricing.

```json
{
  "name": "English Conversation Group A",
  "tutorId": "b1…",
  "capacity": 2,
  "packageHours": 12,
  "studentRate": 150000,
  "tutorRate": 100000
}
```

`201` with the class (admin shape). Errors: `validation_failed`, `tutor_role_required`.

### `PATCH /classes/:id`

**Admin.** Any subset of the `POST` fields.

What happens to existing students is described in [DECISIONS.md](DECISIONS.md#2-what-happens-to-paid-students-when-the-admin-changes-a-class). In short: existing invoices keep their rate, the new tutor rate applies to logbooks approved from now on, and a new tutor takes over future lessons.

`200` with the class. Errors: `capacity_below_enrolled`, `tutor_role_required`, `tutor_schedule_clash`, `class_not_found`.

### `GET /tutors`

**Admin.** Tutors for the class form.

```json
{ "data": [ { "id": "b1…", "fullName": "Budi Santoso" }, { "id": "b2…", "fullName": "Sari Wulandari" } ] }
```

---

## Enrollments

### `POST /enrollments`

**Student.** Enrolls the signed-in student and issues an invoice for one package. The seat is held while the invoice is unpaid.

```json
{ "classId": "f1…" }
```

`201`:

```json
{
  "data": {
    "enrollmentId": "e2…",
    "invoice": {
      "id": "i2…",
      "number": "INV-0002",
      "student": { "id": "c2…", "fullName": "Rizky Pratama" },
      "class": { "id": "f1…", "name": "English Conversation Group A" },
      "hours": 12,
      "rate": 150000,
      "amount": 1800000,
      "status": "unpaid",
      "issuedAt": "2026-11-11T03:00:00Z",
      "paidAt": null,
      "paidBy": null,
      "voidReason": null
    }
  }
}
```

`invoice` has the same shape as in [`GET /invoices`](#get-invoices). Errors: `class_full`, `already_enrolled`, `class_not_found`.

### `GET /enrollments/mine`

**Student.** The student's classes, with seat status and hours. Used by "My class".

```json
{
  "data": [
    {
      "enrollmentId": "e1…",
      "status": "active",
      "class": { "id": "f1…", "name": "English Conversation Group A", "tutorName": "Budi Santoso" },
      "hours": { "bought": 12, "used": 7.5, "left": 4.5 },
      "openInvoice": null,
      "estimate": { "lessonsLeft": 3, "runsOutOn": "2026-11-24" }
    }
  ]
}
```

- `status` is `pending` (seat held, first invoice unpaid) or `active`. Cancelled enrollments are left out.
- `openInvoice` is any unpaid invoice for the class: the first package while `pending`, or a renewal. Same shape as in [`GET /invoices/mine`](#get-invoicesmine).
- `estimate` is set when the scheduled lessons ahead use up the hours left: how many of them the hours still cover, and the WIB date of the last one. `null` otherwise, and always while `pending`. When `left` is `0` it is `{ "lessonsLeft": 0, "runsOutOn": null }`.

### `GET /students`

**Admin.** Every student with their enrollments and hours, sorted by name. Used by the Students page. [Paginated](#pagination).

| Query | Values |
|---|---|
| `page`, `pageSize` | optional, see [Pagination](#pagination) |

```json
{
  "data": [
    {
      "id": "c1…",
      "fullName": "Ayu Lestari",
      "email": "student1@stargeneration.test",
      "enrollments": [
        {
          "enrollmentId": "e1…",
          "classId": "f1…",
          "className": "English Conversation Group A",
          "status": "active",
          "hours": { "bought": 12, "used": 7.5, "left": 4.5 }
        }
      ]
    },
    { "id": "c3…", "fullName": "Dewi Anggraini", "email": "student3@stargeneration.test", "enrollments": [] }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 2, "totalPages": 1 }
}
```

### `POST /enrollments/:id/renew`

**Admin.** Issues a new package invoice at today's package size and student rate. No body.

`201` with the invoice. Errors: `enrollment_not_active`, `unpaid_invoice_exists`, `enrollment_not_found`.

---

## Invoices

### `GET /invoices`

**Admin.** All invoices, newest first. [Paginated](#pagination).

| Query | Values |
|---|---|
| `status` | optional: `unpaid`, `paid`, `void` |
| `page`, `pageSize` | optional, see [Pagination](#pagination) |

```json
{
  "data": [
    {
      "id": "i1…",
      "number": "INV-0001",
      "student": { "id": "c1…", "fullName": "Ayu Lestari" },
      "class": { "id": "f1…", "name": "English Conversation Group A" },
      "hours": 12,
      "rate": 150000,
      "amount": 1800000,
      "status": "paid",
      "issuedAt": "2026-10-28T03:00:00Z",
      "paidAt": "2026-10-28T07:12:00Z",
      "paidBy": { "id": "a1…", "fullName": "Nadia Putri" },
      "voidReason": null
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1, "totalPages": 1 }
}
```

### `GET /invoices/mine`

**Student.** The signed-in student's invoices, newest first. [Paginated](#pagination) (`page`, `pageSize`). Same shape as `GET /invoices`, without `student`.

### `POST /invoices/:id/mark-paid`

**Admin.** Marks an unpaid invoice paid (payment is simulated). The student gets access straight away. No body.

`200` with the invoice. Errors: `invoice_not_unpaid`, `invoice_not_found`.

### `POST /invoices/:id/void`

**Admin.** Voids an invoice for good. There is no "unpay".

```json
{ "reason": "Student withdrew before paying" }
```

`200` with the invoice. Voiding the last open invoice of an enrollment cancels it and frees the seat. Errors: `validation_failed` (no reason), `invoice_already_void`, `invoice_not_found`.

---

## Lessons

### `GET /lessons`

**Admin:** all. **Tutor:** their classes. **Student:** classes they've paid for and still have hours in. At 0 hours only the lessons described in an approved logbook come back (so that logbook keeps showing its entries); the upcoming schedule stays hidden until a renewal is paid.

| Query | Values |
|---|---|
| `classId` | optional |
| `month` | optional, `YYYY-MM` (WIB) |

```json
{
  "data": [
    {
      "id": "l3…",
      "classId": "f1…",
      "className": "English Conversation Group A",
      "tutor": { "id": "b1…", "fullName": "Budi Santoso" },
      "startAt": "2026-11-03T09:00:00Z",
      "endAt": "2026-11-03T10:30:00Z",
      "hours": 1.5,
      "status": "scheduled",
      "cancelReason": null,
      "hasEnded": true,
      "hasEntry": true
    }
  ]
}
```

Sorted by `startAt`. `hasEntry` is only included for admins and tutors.

### `POST /lessons`

**Tutor.** Schedules a lesson in one of their classes.

```json
{
  "classId": "f1…",
  "startAt": "2026-11-17T16:00:00+07:00",
  "endAt": "2026-11-17T17:30:00+07:00"
}
```

`201` with the lesson. Errors: `validation_failed` (end not after start), `lesson_overlap`, `lesson_tutor_mismatch`, `class_not_found`.

### `POST /lessons/:id/cancel`

**Tutor, admin.** Cancels a lesson before it starts. It won't count against anyone's hours and needs no logbook entry.

```json
{ "reason": "Tutor sick" }
```

`200` with the lesson. Errors: `validation_failed` (no reason), `lesson_already_started`, `lesson_cancelled`, `lesson_not_found`.

---

## Logbooks

A logbook's `status` moves `draft` → `submitted` → `approved`, or `submitted` → `changes_requested` → `submitted` again.

### `GET /logbooks`

**Admin:** all. **Tutor:** their classes. **Student:** approved logbooks of classes they've paid for. Newest month first. [Paginated](#pagination).

| Query | Values |
|---|---|
| `classId` | optional |
| `month` | optional, `YYYY-MM` |
| `status` | optional |
| `page`, `pageSize` | optional, see [Pagination](#pagination). The tutor's logbook picker and the student's class page ask for `pageSize=100`, a few years of months. |

```json
{
  "data": [
    {
      "id": "l1…",
      "class": { "id": "f1…", "name": "English Conversation Group A" },
      "month": "2026-10",
      "status": "submitted",
      "entryCount": 4,
      "reviewNote": null
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1, "totalPages": 1 }
}
```

### `GET /logbooks/:id`

One logbook with its entries. For admins and tutors it also lists the finished lessons of that month that still need an entry, so the UI can show "2 of 4 written".

```json
{
  "data": {
    "id": "l1…",
    "class": { "id": "f1…", "name": "English Conversation Group A" },
    "tutor": { "id": "b1…", "fullName": "Budi Santoso" },
    "month": "2026-10",
    "status": "submitted",
    "reviewNote": null,
    "entries": [
      {
        "lesson": { "id": "l2…", "startAt": "2026-10-20T09:00:00Z", "endAt": "2026-10-20T10:30:00Z", "hours": 1.5 },
        "topic": "Introducing yourself at school",
        "activities": "Pair interviews, then each student introduced their partner.",
        "tutorObservation": "Confident with names and hobbies; past tense still shaky.",
        "futureRecommendation": "Describe yesterday in three sentences each day."
      }
    ],
    "lessonsWithoutEntry": [
      { "id": "l5…", "startAt": "2026-10-29T09:00:00Z", "endAt": "2026-10-29T10:30:00Z", "hours": 1.5 }
    ]
  }
}
```

Students never receive `lessonsWithoutEntry` or `reviewNote`.

### `POST /logbooks`

**Tutor.** Opens the logbook for a class and month. If it already exists, it is returned instead.

```json
{ "classId": "f1…", "month": "2026-11" }
```

`201` (created) or `200` (already there), with the logbook.

### `PUT /logbooks/:id/entries/:lessonId`

**Tutor.** Writes or rewrites the entry for one lesson. All four fields are required.

```json
{
  "topic": "Talking about future plans",
  "activities": "\"Going to\" vs \"will\" sorting game, then short presentations.",
  "tutorObservation": "Uses \"going to\" naturally; \"will\" for promises is rare.",
  "futureRecommendation": "Write three promises for next week using \"will\"."
}
```

`200` with the entry. Errors: `validation_failed`, `logbook_locked`, `lesson_not_finished`, `lesson_cancelled`, `lesson_wrong_class`, `lesson_wrong_month`.

### `DELETE /logbooks/:id/entries/:lessonId`

**Tutor.** Removes an entry while the logbook is still editable.

`200` with `{ "data": null }`. Errors: `logbook_locked`.

### `POST /logbooks/:id/submit`

**Tutor.** Finalises the month and sends it for approval. No body.

`200` with the logbook. Errors: `month_not_finished`, `logbook_empty`, `missing_entries`, `logbook_not_editable`.

### `GET /logbooks/:id/preview`

**Admin.** What the tutor will earn if this logbook is approved now, at the current tutor rate.

```json
{
  "data": {
    "tutor": { "id": "b1…", "fullName": "Budi Santoso" },
    "lessons": 4,
    "hours": 6,
    "tutorRate": 100000,
    "total": 600000,
    "alreadyEarned": 0
  }
}
```

`total` covers only lessons not paid yet. `alreadyEarned` counts lessons that were already paid in an earlier approval and won't be paid again.

### `POST /logbooks/:id/request-changes`

**Admin.** Sends a submitted logbook back to the tutor.

```json
{ "note": "29 Oct: please don't name students individually in observations." }
```

`200` with the logbook (`changes_requested`). Errors: `validation_failed` (no note), `logbook_not_submitted`.

### `POST /logbooks/:id/approve`

**Admin.** Approves the logbook, records the tutor's earnings once per lesson, and makes the logbook visible to paid students. Calling it again changes nothing. No body.

`200` with the logbook (`approved`). Errors: `logbook_not_submitted`.

---

## Earnings

### `GET /earnings`

**Tutor:** their own. **Admin:** any tutor with `?tutorId=`.

```json
{
  "data": {
    "tutorRate": 100000,
    "summary": {
      "earnedToDate": 1200000,
      "waitingForApproval": 600000
    },
    "lessons": [
      {
        "lessonId": "l5…",
        "className": "English Conversation Group A",
        "startAt": "2026-10-29T09:00:00Z",
        "endAt": "2026-10-29T10:30:00Z",
        "logbook": { "id": "l1…", "month": "2026-10", "status": "submitted" },
        "hours": 1.5,
        "rate": 100000,
        "amount": 150000
      }
    ]
  }
}
```

- `earnedToDate`: approved earnings, at the rate locked in at approval.
- `waitingForApproval`: lessons in submitted logbooks, at today's rate.
- `tutorRate`: the rate in force right now, taken from the tutor's class with the most recent lesson (the first of their classes when there is no lesson yet). It is the rate used for the lessons still waiting for approval, not a historic one.
- Student rates never appear here.

---

## Flows

**Student enrolls and gets access**

1. `GET /classes/catalogue`, then pick a class with `seatsLeft > 0`.
2. `POST /enrollments`, which returns an unpaid invoice.
3. Admin: `GET /invoices?status=unpaid`, then `POST /invoices/:id/mark-paid`.
4. Student: `GET /enrollments/mine` (now `active` with hours), then `GET /lessons` and `GET /logbooks`.

**A tutor's month**

1. `POST /lessons` for each lesson (`POST /lessons/:id/cancel` if one is called off).
2. After each lesson: `POST /logbooks` (first time in the month), then `PUT /logbooks/:id/entries/:lessonId`.
3. After the month ends: `POST /logbooks/:id/submit`.
4. Admin: `GET /logbooks/:id/preview`, then `POST /logbooks/:id/approve` or `POST /logbooks/:id/request-changes`.
5. On changes requested: the tutor edits entries and submits again.
6. Tutor: `GET /earnings`.

**Renewal**

1. Admin sees `hours_low` in `GET /dashboard`.
2. `POST /enrollments/:id/renew`, which returns an unpaid invoice.
3. `POST /invoices/:id/mark-paid`, and the student's hours go up by one package.
