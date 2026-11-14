import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { idSchema } from '../../common/schemas/id.schema.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { ClassesService } from './classes.service.js';
import {
  type CreateClassInput,
  createClassSchema,
  type UpdateClassInput,
  updateClassSchema,
} from './schemas/class.schema.js';

@Controller()
export class ClassesController {
  constructor(private readonly classes: ClassesService) {}

  // Declared before `classes/:id` so "catalogue" isn't read as an id.
  @Get('classes/catalogue')
  @Roles('student', 'admin')
  catalogue(@CurrentUser() user: AuthUser) {
    return this.classes.catalogue(user);
  }

  @Get('classes')
  @Roles('admin', 'tutor')
  list(@CurrentUser() user: AuthUser) {
    return this.classes.list(user);
  }

  @Get('classes/:id')
  get(@CurrentUser() user: AuthUser, @Param('id', { schema: idSchema }) id: string) {
    return this.classes.get(user, id);
  }

  @Post('classes')
  @Roles('admin')
  create(@CurrentUser() user: AuthUser, @Body({ schema: createClassSchema }) body: CreateClassInput) {
    return this.classes.create(user, body);
  }

  @Patch('classes/:id')
  @Roles('admin')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: idSchema }) id: string,
    @Body({ schema: updateClassSchema }) body: UpdateClassInput,
  ) {
    return this.classes.update(user, id, body);
  }

  @Get('tutors')
  @Roles('admin')
  tutors(@CurrentUser() user: AuthUser) {
    return this.classes.tutors(user);
  }
}
