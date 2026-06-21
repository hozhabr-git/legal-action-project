import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AI_SERVICE } from './ai.interface';
import { MockAIService } from './mock-ai.service';
import { OpenAIService } from './openai.service';

@Module({
  imports: [ConfigModule],
  providers: [
    MockAIService,
    OpenAIService,
    {
      provide: AI_SERVICE,
      useFactory: (config: ConfigService, mock: MockAIService, openai: OpenAIService) => {
        const provider = config.get<string>('AI_PROVIDER', 'mock');
        return provider === 'openai' ? openai : mock;
      },
      inject: [ConfigService, MockAIService, OpenAIService],
    },
  ],
  exports: [AI_SERVICE, MockAIService, OpenAIService],
})
export class AIModule {}
