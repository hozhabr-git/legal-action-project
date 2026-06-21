import { Module } from '@nestjs/common';
import { DiscussionsController } from '../controllers/discussions.controller';
import { DiscussionsService } from '../../application/services/discussions.service';

@Module({
  controllers: [DiscussionsController],
  providers: [DiscussionsService],
})
export class DiscussionsModule {}
