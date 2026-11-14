import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { idSchema } from '../../common/schemas/id.schema.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { InvoicesService } from './invoices.service.js';
import {
  type ListInvoicesQuery,
  listInvoicesSchema,
  type ListMyInvoicesQuery,
  listMyInvoicesSchema,
  type VoidInvoiceInput,
  voidInvoiceSchema,
} from './schemas/invoice.schema.js';

@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @Get()
  @Roles('admin')
  list(@CurrentUser() user: AuthUser, @Query({ schema: listInvoicesSchema }) query: ListInvoicesQuery) {
    return this.invoices.list(user, query);
  }

  @Get('mine')
  @Roles('student')
  mine(@CurrentUser() user: AuthUser, @Query({ schema: listMyInvoicesSchema }) query: ListMyInvoicesQuery) {
    return this.invoices.listMine(user, query);
  }

  @Post(':id/mark-paid')
  @Roles('admin')
  @HttpCode(200)
  markPaid(@CurrentUser() user: AuthUser, @Param('id', { schema: idSchema }) id: string) {
    return this.invoices.markPaid(user, id);
  }

  @Post(':id/void')
  @Roles('admin')
  @HttpCode(200)
  void(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: idSchema }) id: string,
    @Body({ schema: voidInvoiceSchema }) body: VoidInvoiceInput,
  ) {
    return this.invoices.void(user, id, body);
  }
}
