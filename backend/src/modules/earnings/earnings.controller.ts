import { Controller, Get, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { EarningsService } from './earnings.service.js';
import { type ListEarningsQuery, listEarningsSchema } from './schemas/earnings.schema.js';

@Controller('earnings')
export class EarningsController {
  constructor(private readonly earnings: EarningsService) {}

  @Get()
  @Roles('tutor', 'admin')
  list(@CurrentUser() user: AuthUser, @Query({ schema: listEarningsSchema }) query: ListEarningsQuery) {
    return this.earnings.list(user, query.tutorId);
  }
}
