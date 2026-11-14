import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { idSchema } from '../../common/schemas/id.schema.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { LogbooksService } from './logbooks.service.js';
import {
  type CreateLogbookInput,
  createLogbookSchema,
  type ListLogbooksQuery,
  listLogbooksSchema,
  type LogbookEntryInput,
  logbookEntrySchema,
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

  @Post()
  @Roles('tutor')
  async create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createLogbookSchema }) body: CreateLogbookInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { logbook, created } = await this.logbooks.create(user, body);
    res.status(created ? 201 : 200);
    return logbook;
  }

  @Put(':id/entries/:lessonId')
  @Roles('tutor')
  @HttpCode(200)
  saveEntry(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: idSchema }) id: string,
    @Param('lessonId', { schema: idSchema }) lessonId: string,
    @Body({ schema: logbookEntrySchema }) body: LogbookEntryInput,
  ) {
    return this.logbooks.saveEntry(user, id, lessonId, body);
  }

  @Delete(':id/entries/:lessonId')
  @Roles('tutor')
  @HttpCode(200)
  deleteEntry(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: idSchema }) id: string,
    @Param('lessonId', { schema: idSchema }) lessonId: string,
  ) {
    return this.logbooks.deleteEntry(user, id, lessonId);
  }

  @Post(':id/submit')
  @Roles('tutor')
  @HttpCode(200)
  submit(@CurrentUser() user: AuthUser, @Param('id', { schema: idSchema }) id: string) {
    return this.logbooks.submit(user, id);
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
