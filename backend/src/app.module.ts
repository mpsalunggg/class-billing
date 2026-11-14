import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from './config/config.module.js';
import { HealthModule } from './health/health.module.js';
import { ClassesModule } from './modules/classes/classes.module.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { EarningsModule } from './modules/earnings/earnings.module.js';
import { EnrollmentsModule } from './modules/enrollments/enrollments.module.js';
import { InvoicesModule } from './modules/invoices/invoices.module.js';
import { LessonsModule } from './modules/lessons/lessons.module.js';
import { LogbooksModule } from './modules/logbooks/logbooks.module.js';
import { SupabaseModule } from './supabase/supabase.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule,
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    SupabaseModule,
    AuthModule,
    HealthModule,
    DashboardModule,
    ClassesModule,
    EnrollmentsModule,
    InvoicesModule,
    LessonsModule,
    LogbooksModule,
    EarningsModule,
  ],
})
export class AppModule {}
