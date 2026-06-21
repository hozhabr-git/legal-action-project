import { IsOptional, IsString, IsDateString, IsBoolean, IsEnum } from 'class-validator';
import { DeadlineEntityType } from '@prisma/client';

export class CreateDeadlineDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsDateString()
  dueDate!: string;

  @IsEnum(DeadlineEntityType)
  entityType!: DeadlineEntityType;

  @IsOptional()
  @IsString()
  caseId?: string;

  @IsOptional()
  @IsString()
  contractId?: string;

  @IsOptional()
  @IsString()
  noticeId?: string;

  @IsOptional()
  @IsString()
  assigneeId?: string;
}

export class UpdateDeadlineDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;

  @IsOptional()
  @IsString()
  assigneeId?: string;
}
