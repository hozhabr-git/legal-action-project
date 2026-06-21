import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReassignItemDto {
  @ApiProperty()
  @IsString()
  entityType!: 'CASE' | 'CONTRACT' | 'TASK' | 'DEADLINE';

  @ApiProperty()
  @IsString()
  entityId!: string;

  @ApiProperty()
  @IsString()
  newOwnerId!: string;
}

export class BulkOffboardDto {
  @ApiProperty({ description: 'User being offboarded' })
  @IsString()
  fromUserId!: string;

  @ApiProperty({ description: 'User receiving transferred work' })
  @IsString()
  toUserId!: string;

  @ApiPropertyOptional({ description: 'Specific entity types to transfer; all if omitted' })
  @IsOptional()
  @IsArray()
  entityTypes?: ('CASE' | 'CONTRACT' | 'TASK' | 'DEADLINE')[];
}
