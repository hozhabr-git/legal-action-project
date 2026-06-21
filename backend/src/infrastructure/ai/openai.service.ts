import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AIService,
  AICompletionRequest,
  AICompletionResponse,
  AIEmbeddingRequest,
  AIEmbeddingResponse,
} from './ai.interface';

@Injectable()
export class OpenAIService implements AIService {
  constructor(private readonly config: ConfigService) {}

  private get apiKey(): string {
    return this.config.get<string>('OPENAI_API_KEY', '');
  }

  private get model(): string {
    return this.config.get<string>('OPENAI_MODEL', 'gpt-4o-mini');
  }

  async complete(request: AICompletionRequest): Promise<AICompletionResponse> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          ...(request.systemPrompt
            ? [{ role: 'system', content: request.systemPrompt }]
            : []),
          { role: 'user', content: request.prompt },
        ],
        max_tokens: request.maxTokens ?? 1000,
        temperature: request.temperature ?? 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = (await response.json()) as {
      choices: { message: { content: string } }[];
      usage?: { total_tokens: number };
    };

    return {
      content: data.choices[0]?.message?.content ?? '',
      provider: 'openai',
      model: this.model,
      tokensUsed: data.usage?.total_tokens,
    };
  }

  async embed(request: AIEmbeddingRequest): Promise<AIEmbeddingResponse> {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: 'text-embedding-3-small',
        input: request.text,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI Embeddings API error: ${response.statusText}`);
    }

    const data = (await response.json()) as {
      data: { embedding: number[] }[];
    };

    const embedding = data.data[0]?.embedding ?? [];
    return {
      embedding,
      provider: 'openai',
      dimensions: embedding.length,
    };
  }

  async summarize(text: string): Promise<string> {
    const result = await this.complete({
      prompt: `لطفاً متن زیر را به فارسی خلاصه کن:\n\n${text}`,
      systemPrompt: 'You are a legal document summarizer. Respond in Persian.',
      maxTokens: 500,
    });
    return result.content;
  }

  async analyzeCase(description: string): Promise<string> {
    const result = await this.complete({
      prompt: `تحلیل حقوقی پرونده زیر را ارائه دهید:\n\n${description}`,
      systemPrompt:
        'You are an expert legal analyst specializing in Iranian law. Respond in Persian.',
      maxTokens: 1000,
    });
    return result.content;
  }
}
