import { IsEnum, IsOptional, IsString, IsDateString } from 'class-validator';
import { NoticeType, NoticeStatus } from '@prisma/client';

export class CreateNoticeDto {
  @IsString()
  title!: string;

  @IsString()
  content!: string;

  @IsString()
  sender!: string;

  @IsDateString()
  receivedDate!: string;

  @IsOptional()
  @IsDateString()
  responseDeadline?: string;

  @IsOptional()
  @IsEnum(NoticeType)
  type?: NoticeType;

  @IsOptional()
  @IsEnum(NoticeStatus)
  status?: NoticeStatus;

  @IsOptional()
  @IsString()
  caseId?: string;

  @IsOptional()
  @IsString()
  contractId?: string;
}

export class UpdateNoticeDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  sender?: string;

  @IsOptional()
  @IsDateString()
  receivedDate?: string;

  @IsOptional()
  @IsDateString()
  responseDeadline?: string;

  @IsOptional()
  @IsEnum(NoticeType)
  type?: NoticeType;

  @IsOptional()
  @IsEnum(NoticeStatus)
  status?: NoticeStatus;
}
