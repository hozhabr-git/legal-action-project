import { Module } from '@nestjs/common';
import { AIController } from '../controllers/ai.controller';
import { AIApplicationService } from '../../application/services/ai.service';
import { AIModule } from '../../infrastructure/ai/ai.module';

@Module({
  imports: [AIModule],
  controllers: [AIController],
  providers: [AIApplicationService],
})
export class AIAppModule {}
