import { Module } from '@nestjs/common';
import { ContractsController } from '../controllers/contracts.controller';
import { ContractsService } from '../../application/services/contracts.service';

@Module({
  controllers: [ContractsController],
  providers: [ContractsService],
})
export class ContractsModule {}
