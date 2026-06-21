import { Module } from '@nestjs/common';
import { DashboardController } from '../controllers/dashboard.controller';
import { DashboardService } from '../../application/services/dashboard.service';
import { DeadlinesModule } from './deadlines.module';

@Module({
  imports: [DeadlinesModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
