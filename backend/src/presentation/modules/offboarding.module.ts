import { Module } from '@nestjs/common';
import { OffboardingController } from '../controllers/offboarding.controller';
import { OffboardingService } from '../../application/services/offboarding.service';

@Module({
  controllers: [OffboardingController],
  providers: [OffboardingService],
  exports: [OffboardingService],
})
export class OffboardingModule {}
