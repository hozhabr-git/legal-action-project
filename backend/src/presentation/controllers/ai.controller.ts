import { Controller, Post, Body } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiForbiddenResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AIApplicationService } from '../../application/services/ai.service';
import {
  AICompletionDto,
  AISummarizeDto,
  AIAnalyzeCaseDto,
  AICompletionResponseDto,
  AISummarizeResponseDto,
  AIAnalyzeCaseResponseDto,
} from '../../application/dto/ai.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';

@ApiTags('AI')
@ApiBearerAuth()
@Controller('ai')
export class AIController {
  constructor(private readonly aiService: AIApplicationService) {}

  @Post('complete')
  @RequirePermissions(PermissionCode.AI_USE)
  @ApiOperation({
    summary: 'AI text completion',
    description:
      'Runs a completion request through the configured AI provider (`mock` or `openai`). Requires the `ai:use` permission.',
  })
  @ApiOkResponse({ type: AICompletionResponseDto })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiForbiddenResponse({ description: 'User lacks the ai:use permission (e.g. Viewer role)' })
  complete(@Body() dto: AICompletionDto) {
    return this.aiService.complete(dto);
  }

  @Post('summarize')
  @RequirePermissions(PermissionCode.AI_USE)
  @ApiOperation({
    summary: 'Summarize text using AI',
    description: 'Returns a Persian summary of the submitted text. Requires the `ai:use` permission.',
  })
  @ApiOkResponse({ type: AISummarizeResponseDto })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiForbiddenResponse({ description: 'User lacks the ai:use permission (e.g. Viewer role)' })
  summarize(@Body() dto: AISummarizeDto) {
    return this.aiService.summarize(dto);
  }

  @Post('analyze-case')
  @RequirePermissions(PermissionCode.AI_USE)
  @ApiOperation({
    summary: 'Analyze a legal case using AI',
    description:
      'Returns a Persian legal analysis for the case description. Requires the `ai:use` permission.',
  })
  @ApiOkResponse({ type: AIAnalyzeCaseResponseDto })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiForbiddenResponse({ description: 'User lacks the ai:use permission (e.g. Viewer role)' })
  analyzeCase(@Body() dto: AIAnalyzeCaseDto) {
    return this.aiService.analyzeCase(dto);
  }
}
