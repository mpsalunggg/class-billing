import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { idSchema } from '../../common/schemas/id.schema.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { EnrollmentsService } from './enrollments.service.js';
import {
  type EnrollInput,
  enrollSchema,
  type ListStudentsQuery,
  listStudentsSchema,
} from './schemas/enrollment.schema.js';

@Controller()
export class EnrollmentsController {
  constructor(private readonly enrollments: EnrollmentsService) {}

  @Post('enrollments')
  @Roles('student')
  enroll(@CurrentUser() user: AuthUser, @Body({ schema: enrollSchema }) body: EnrollInput) {
    return this.enrollments.enroll(user, body);
  }

  @Get('enrollments/mine')
  @Roles('student')
  mine(@CurrentUser() user: AuthUser) {
    return this.enrollments.mine(user);
  }

  @Get('students')
  @Roles('admin')
  students(@CurrentUser() user: AuthUser, @Query({ schema: listStudentsSchema }) query: ListStudentsQuery) {
    return this.enrollments.students(user, query);
  }

  @Post('enrollments/:id/renew')
  @Roles('admin')
  renew(@CurrentUser() user: AuthUser, @Param('id', { schema: idSchema }) id: string) {
    return this.enrollments.renew(user, id);
  }
}
