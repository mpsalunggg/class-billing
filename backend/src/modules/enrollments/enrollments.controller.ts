import { Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { idSchema } from '../../common/schemas/id.schema.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { EnrollmentsService } from './enrollments.service.js';

@Controller()
export class EnrollmentsController {
  constructor(private readonly enrollments: EnrollmentsService) {}

  @Get('students')
  @Roles('admin')
  students(@CurrentUser() user: AuthUser) {
    return this.enrollments.students(user);
  }

  @Post('enrollments/:id/renew')
  @Roles('admin')
  renew(@CurrentUser() user: AuthUser, @Param('id', { schema: idSchema }) id: string) {
    return this.enrollments.renew(user, id);
  }
}
