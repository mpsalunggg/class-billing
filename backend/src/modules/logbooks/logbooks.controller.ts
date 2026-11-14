import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { idSchema } from '../../common/schemas/id.schema.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { LogbooksService } from './logbooks.service.js';
import {
  type ListLogbooksQuery,
  listLogbooksSchema,
  type RequestChangesInput,
  requestChangesSchema,
} from './schemas/logbook.schema.js';

@Controller('logbooks')
export class LogbooksController {
  constructor(private readonly logbooks: LogbooksService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query({ schema: listLogbooksSchema }) query: ListLogbooksQuery) {
    return this.logbooks.list(user, query);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id', { schema: idSchema }) id: string) {
    return this.logbooks.get(user, id);
  }

  @Get(':id/preview')
  @Roles('admin')
  preview(@CurrentUser() user: AuthUser, @Param('id', { schema: idSchema }) id: string) {
    return this.logbooks.preview(user, id);
  }

  @Post(':id/request-changes')
  @Roles('admin')
  @HttpCode(200)
  requestChanges(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: idSchema }) id: string,
    @Body({ schema: requestChangesSchema }) body: RequestChangesInput,
  ) {
    return this.logbooks.requestChanges(user, id, body);
  }

  @Post(':id/approve')
  @Roles('admin')
  @HttpCode(200)
  approve(@CurrentUser() user: AuthUser, @Param('id', { schema: idSchema }) id: string) {
    return this.logbooks.approve(user, id);
  }
}
