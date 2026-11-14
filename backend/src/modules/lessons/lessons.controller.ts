import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { idSchema } from '../../common/schemas/id.schema.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { LessonsService } from './lessons.service.js';
import {
  type CancelLessonInput,
  cancelLessonSchema,
  type CreateLessonInput,
  createLessonSchema,
  type ListLessonsQuery,
  listLessonsSchema,
} from './schemas/lesson.schema.js';

@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessons: LessonsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query({ schema: listLessonsSchema }) query: ListLessonsQuery) {
    return this.lessons.list(user, query);
  }

  @Post()
  @Roles('tutor')
  schedule(@CurrentUser() user: AuthUser, @Body({ schema: createLessonSchema }) body: CreateLessonInput) {
    return this.lessons.schedule(user, body);
  }

  @Post(':id/cancel')
  @Roles('tutor', 'admin')
  @HttpCode(200)
  cancel(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: idSchema }) id: string,
    @Body({ schema: cancelLessonSchema }) body: CancelLessonInput,
  ) {
    return this.lessons.cancel(user, id, body);
  }
}
