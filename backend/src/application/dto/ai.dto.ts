import { IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AICompletionDto {
  @ApiProperty({
    example: 'Analyze this contract clause regarding termination...',
    description: 'User prompt sent to the AI provider',
  })
  @IsString()
  prompt!: string;

  @ApiPropertyOptional({
    example: 'You are a legal expert specializing in Iranian commercial law.',
    description: 'Optional system instruction that sets assistant behavior',
  })
  @IsString()
  systemPrompt?: string;
}

export class AISummarizeDto {
  @ApiProperty({
    example: 'Long legal document text to summarize in Persian...',
    description: 'Full text to summarize',
  })
  @IsString()
  text!: string;
}

export class AIAnalyzeCaseDto {
  @ApiProperty({
    example: 'Commercial dispute between two companies over a supply contract...',
    description: 'Case description for legal analysis',
  })
  @IsString()
  description!: string;
}

export class AICompletionResponseDto {
  @ApiProperty({ example: '[Mock AI Response] Based on your prompt: "..."' })
  content!: string;

  @ApiProperty({ example: 'mock', enum: ['mock', 'openai'] })
  provider!: string;

  @ApiProperty({ example: 'mock-model-v1' })
  model!: string;

  @ApiPropertyOptional({ example: 50 })
  tokensUsed?: number;
}

export class AISummarizeResponseDto {
  @ApiProperty({ example: '[خلاصه] متن خلاصه‌شده...' })
  summary!: string;
}

export class AIAnalyzeCaseResponseDto {
  @ApiProperty({ example: '[تحلیل پرونده] بر اساس توضیحات ارائه شده...' })
  analysis!: string;
}
