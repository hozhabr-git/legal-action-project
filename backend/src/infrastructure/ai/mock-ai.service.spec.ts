import { Test, TestingModule } from '@nestjs/testing';
import { MockAIService } from './mock-ai.service';

describe('MockAIService', () => {
  let service: MockAIService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MockAIService],
    }).compile();

    service = module.get<MockAIService>(MockAIService);
  });

  it('should complete a prompt', async () => {
    const result = await service.complete({ prompt: 'Test prompt' });
    expect(result.content).toContain('Mock AI Response');
    expect(result.provider).toBe('mock');
  });

  it('should summarize text', async () => {
    const result = await service.summarize('This is a long legal document text');
    expect(result).toContain('خلاصه');
  });

  it('should analyze a case', async () => {
    const result = await service.analyzeCase('Commercial dispute case');
    expect(result).toContain('تحلیل پرونده');
  });

  it('should generate embeddings', async () => {
    const result = await service.embed({ text: 'test text' });
    expect(result.embedding).toHaveLength(128);
    expect(result.provider).toBe('mock');
  });
});
