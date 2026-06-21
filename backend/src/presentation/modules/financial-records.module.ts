import { Module } from '@nestjs/common';
import { FinancialRecordsController } from '../controllers/financial-records.controller';
import { FinancialRecordsService } from '../../application/services/financial-records.service';

@Module({
  controllers: [FinancialRecordsController],
  providers: [FinancialRecordsService],
})
export class FinancialRecordsModule {}
