import { Module } from '@nestjs/common';
import { ActivityLogsController } from '../controllers/activity-logs.controller';
import { ActivityLogsService } from '../../application/services/activity-logs.service';

@Module({
  controllers: [ActivityLogsController],
  providers: [ActivityLogsService],
})
export class ActivityLogsModule {}
