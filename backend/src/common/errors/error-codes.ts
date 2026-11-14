import { HttpStatus } from '@nestjs/common';

// Keep in sync with the error table in docs/API.md.
export const ERROR_CODES = {
  unauthorized: [HttpStatus.UNAUTHORIZED, 'Please sign in again.'],
  forbidden: [HttpStatus.FORBIDDEN, "You don't have access to this."],
  not_found: [HttpStatus.NOT_FOUND, 'Not found.'],
  validation_failed: [HttpStatus.BAD_REQUEST, 'Some fields are invalid.'],
  reason_required: [HttpStatus.BAD_REQUEST, 'Please give a reason.'],
  note_required: [HttpStatus.BAD_REQUEST, 'Please say what needs fixing.'],

  class_not_found: [HttpStatus.NOT_FOUND, 'Class not found.'],
  enrollment_not_found: [HttpStatus.NOT_FOUND, 'Enrollment not found.'],
  invoice_not_found: [HttpStatus.NOT_FOUND, 'Invoice not found.'],
  lesson_not_found: [HttpStatus.NOT_FOUND, 'Lesson not found.'],
  logbook_not_found: [HttpStatus.NOT_FOUND, 'Logbook not found.'],

  class_full: [HttpStatus.CONFLICT, 'This class is full.'],
  already_enrolled: [HttpStatus.CONFLICT, "You're already enrolled in this class."],
  capacity_below_enrolled: [HttpStatus.CONFLICT, "Capacity can't be lower than the students already enrolled."],
  tutor_role_required: [HttpStatus.CONFLICT, 'The assigned person must be a tutor.'],
  tutor_schedule_clash: [HttpStatus.CONFLICT, 'The new tutor already teaches at the time of an upcoming lesson.'],
  invoice_not_unpaid: [HttpStatus.CONFLICT, 'Only unpaid invoices can be marked paid.'],
  invoice_already_void: [HttpStatus.CONFLICT, 'This invoice is already void.'],
  enrollment_not_active: [HttpStatus.CONFLICT, 'Renewals are only for students who have paid.'],
  unpaid_invoice_exists: [HttpStatus.CONFLICT, 'This student already has an unpaid invoice.'],
  lesson_overlap: [HttpStatus.CONFLICT, 'You already teach at this time.'],
  lesson_tutor_mismatch: [HttpStatus.CONFLICT, "Only the class's tutor can schedule its lessons."],
  lesson_must_be_scheduled: [HttpStatus.CONFLICT, 'A new lesson must be scheduled, not cancelled.'],
  lesson_already_started: [HttpStatus.CONFLICT, "This lesson has already started and can't be changed."],
  lesson_cancelled: [HttpStatus.CONFLICT, 'This lesson was cancelled.'],
  lesson_not_finished: [HttpStatus.CONFLICT, 'You can write an entry once the lesson has ended.'],
  lesson_wrong_class: [HttpStatus.CONFLICT, 'This lesson belongs to another class.'],
  lesson_wrong_month: [HttpStatus.CONFLICT, "This lesson belongs to another month's logbook."],
  logbook_locked: [HttpStatus.CONFLICT, "This logbook can't be edited right now."],
  logbook_read_only: [HttpStatus.CONFLICT, 'Approved logbooks are read-only.'],
  logbook_not_editable: [HttpStatus.CONFLICT, 'Only draft logbooks or ones sent back can be submitted.'],
  logbook_not_submitted: [HttpStatus.CONFLICT, 'Only submitted logbooks can be reviewed.'],
  logbook_empty: [HttpStatus.CONFLICT, 'Add at least one entry before submitting.'],
  missing_entries: [HttpStatus.CONFLICT, 'Every finished lesson this month needs an entry.'],
  month_not_finished: [HttpStatus.CONFLICT, 'You can submit once the month has ended.'],

  conflict: [HttpStatus.CONFLICT, 'This already exists.'],

  internal_error: [HttpStatus.INTERNAL_SERVER_ERROR, 'Something went wrong. Please try again.'],
} as const satisfies Record<string, readonly [HttpStatus, string]>;

export type ErrorCode = keyof typeof ERROR_CODES;

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && Object.hasOwn(ERROR_CODES, value);
}
