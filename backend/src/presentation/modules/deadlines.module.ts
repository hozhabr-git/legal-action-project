import { Module } from '@nestjs/common';
import { DeadlinesController } from '../controllers/deadlines.controller';
import { DeadlinesService } from '../../application/services/deadlines.service';

@Module({
  controllers: [DeadlinesController],
  providers: [DeadlinesService],
  exports: [DeadlinesService],
})
export class DeadlinesModule {}
