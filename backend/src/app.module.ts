import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { DatabaseModule } from './infrastructure/database/database.module';
import { AIModule } from './infrastructure/ai/ai.module';
import { AuthModule } from './presentation/modules/auth.module';
import { CasesModule } from './presentation/modules/cases.module';
import { ContractsModule } from './presentation/modules/contracts.module';
import { NoticesModule } from './presentation/modules/notices.module';
import { DeadlinesModule } from './presentation/modules/deadlines.module';
import { TasksModule } from './presentation/modules/tasks.module';
import { DocumentsModule } from './presentation/modules/documents.module';
import { ActivityLogsModule } from './presentation/modules/activity-logs.module';
import { DashboardModule } from './presentation/modules/dashboard.module';
import { AIAppModule } from './presentation/modules/ai.module';
import { OffboardingModule } from './presentation/modules/offboarding.module';
import { PermissionsModule } from './presentation/modules/permissions.module';
import { UsersModule } from './presentation/modules/users.module';
import { DiscussionsModule } from './presentation/modules/discussions.module';
import { FinancialRecordsModule } from './presentation/modules/financial-records.module';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard';
import { PermissionsGuard } from './presentation/guards/permissions.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env.development', '../.env.example'],
    }),
    DatabaseModule,
    AIModule,
    AuthModule,
    CasesModule,
    ContractsModule,
    NoticesModule,
    DeadlinesModule,
    TasksModule,
    DocumentsModule,
    ActivityLogsModule,
    DashboardModule,
    AIAppModule,
    OffboardingModule,
    PermissionsModule,
    UsersModule,
    DiscussionsModule,
    FinancialRecordsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
