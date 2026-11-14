import { Module } from '@nestjs/common';
import { LogbooksController } from './logbooks.controller.js';
import { LogbooksService } from './logbooks.service.js';

@Module({
  controllers: [LogbooksController],
  providers: [LogbooksService],
})
export class LogbooksModule {}
