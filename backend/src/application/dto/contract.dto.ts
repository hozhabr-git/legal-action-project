import { IsEnum, IsOptional, IsString, IsDateString } from 'class-validator';
import { ContractStatus, ContractType } from '@prisma/client';

export class CreateContractDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsEnum(ContractType)
  type?: ContractType;

  @IsString()
  counterparty!: string;

  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;

  @IsOptional()
  @IsString()
  keyTerms?: string;

  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @IsOptional()
  @IsDateString()
  renewalDate?: string;

  @IsOptional()
  @IsString()
  ownerId?: string;

  @IsOptional()
  @IsString()
  caseId?: string;
}

export class UpdateContractDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsEnum(ContractType)
  type?: ContractType;

  @IsOptional()
  @IsString()
  counterparty?: string;

  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;

  @IsOptional()
  @IsString()
  keyTerms?: string;

  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @IsOptional()
  @IsDateString()
  renewalDate?: string;

  @IsOptional()
  @IsString()
  ownerId?: string;
}

export class ReassignContractDto {
  @IsString()
  newOwnerId!: string;
}
