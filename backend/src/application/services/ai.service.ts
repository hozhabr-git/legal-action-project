import { Inject, Injectable } from '@nestjs/common';
import { AIService, AI_SERVICE } from '../../infrastructure/ai/ai.interface';
import { AICompletionDto, AISummarizeDto, AIAnalyzeCaseDto } from '../dto/ai.dto';

@Injectable()
export class AIApplicationService {
  constructor(@Inject(AI_SERVICE) private readonly ai: AIService) {}

  async complete(dto: AICompletionDto) {
    return this.ai.complete({
      prompt: dto.prompt,
      systemPrompt: dto.systemPrompt,
    });
  }

  async summarize(dto: AISummarizeDto) {
    const summary = await this.ai.summarize(dto.text);
    return { summary };
  }

  async analyzeCase(dto: AIAnalyzeCaseDto) {
    const analysis = await this.ai.analyzeCase(dto.description);
    return { analysis };
  }

  async embed(text: string) {
    return this.ai.embed({ text });
  }
}
