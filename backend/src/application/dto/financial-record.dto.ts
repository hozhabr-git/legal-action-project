import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { FinancialRecordType } from '@prisma/client';

export class CreateFinancialRecordDto {
  @IsString()
  title!: string;

  @IsInt()
  @Min(0)
  amount!: number;

  @IsEnum(FinancialRecordType)
  type!: FinancialRecordType;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  caseId?: string;

  @IsOptional()
  @IsString()
  contractId?: string;
}

export class UpdateFinancialRecordDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  amount?: number;

  @IsOptional()
  @IsEnum(FinancialRecordType)
  type?: FinancialRecordType;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  caseId?: string;

  @IsOptional()
  @IsString()
  contractId?: string;
}
