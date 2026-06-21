import { Injectable } from '@nestjs/common';
import {
  AIService,
  AICompletionRequest,
  AICompletionResponse,
  AIEmbeddingRequest,
  AIEmbeddingResponse,
} from './ai.interface';

@Injectable()
export class MockAIService implements AIService {
  async complete(request: AICompletionRequest): Promise<AICompletionResponse> {
    return {
      content: `[Mock AI Response] Based on your prompt: "${request.prompt.slice(0, 100)}..."`,
      provider: 'mock',
      model: 'mock-model-v1',
      tokensUsed: 50,
    };
  }

  async embed(request: AIEmbeddingRequest): Promise<AIEmbeddingResponse> {
    const hash = request.text.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const embedding = Array.from({ length: 128 }, (_, i) => Math.sin(hash + i) * 0.5);
    return {
      embedding,
      provider: 'mock',
      dimensions: 128,
    };
  }

  async summarize(text: string): Promise<string> {
    return `[خلاصه] ${text.slice(0, 200)}${text.length > 200 ? '...' : ''}`;
  }

  async analyzeCase(description: string): Promise<string> {
    return `[تحلیل پرونده] بر اساس توضیحات ارائه شده، این پرونده نیاز به بررسی دقیق‌تر دارد. ${description.slice(0, 150)}`;
  }
}
