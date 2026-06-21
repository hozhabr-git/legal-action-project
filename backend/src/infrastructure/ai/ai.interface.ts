export interface AICompletionRequest {
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AICompletionResponse {
  content: string;
  provider: string;
  model: string;
  tokensUsed?: number;
}

export interface AIEmbeddingRequest {
  text: string;
}

export interface AIEmbeddingResponse {
  embedding: number[];
  provider: string;
  dimensions: number;
}

export abstract class AIService {
  abstract complete(request: AICompletionRequest): Promise<AICompletionResponse>;
  abstract embed(request: AIEmbeddingRequest): Promise<AIEmbeddingResponse>;
  abstract summarize(text: string): Promise<string>;
  abstract analyzeCase(description: string): Promise<string>;
}

export const AI_SERVICE = Symbol('AI_SERVICE');
