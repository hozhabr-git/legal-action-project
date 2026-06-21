import { IsOptional, IsString, IsEnum } from 'class-validator';
import { DocumentType } from '@prisma/client';

export class CreateDocumentDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  fileName!: string;

  @IsString()
  filePath!: string;

  @IsString()
  mimeType!: string;

  @IsOptional()
  size?: number;

  @IsOptional()
  @IsEnum(DocumentType)
  type?: DocumentType;

  @IsOptional()
  @IsString()
  caseId?: string;

  @IsOptional()
  @IsString()
  contractId?: string;
}

export class UpdateDocumentDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(DocumentType)
  type?: DocumentType;
}
