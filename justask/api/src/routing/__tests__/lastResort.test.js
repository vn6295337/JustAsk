import { jest } from '@jest/globals';

const {
  gemmaSortKey,
  matchGoogleGemma,
  matchOpenRouterGemma,
  discoverLastResortModels,
  getLastResortModels,
  _resetLastResort,
} = await import('../lastResort.js');

// Shapes as returned by the APIs (see justask-registry outputs, 2026-12-01)
const googleModels = [
  { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
  { name: 'models/gemma-4-26b-a4b-it', supportedGenerationMethods: ['generateContent'] },
  { name: 'models/gemma-4-31b-it', supportedGenerationMethods: ['generateContent'] },
  { name: 'models/gemma-3-27b-it', supportedGenerationMethods: ['generateContent'] },
  { name: 'models/gemma-4-e2b-it', supportedGenerationMethods: ['generateContent'] },
  { name: 'models/gemma-5-9b-it', supportedGenerationMethods: ['embedContent'] },
  { name: 'models/gemma-4-31b', supportedGenerationMethods: ['generateContent'] },
];
const openRouterModels = [
  { id: 'google/gemma-4-31b-it' },
  { id: 'google/gemma-3-27b-it' },
  { id: 'google/gemma-4-26b-a4b-it:free' },
  { id: 'google/gemma-4-31b-it:free' },
  { id: 'google/gemini-2.5-flash-lite' },
  { id: 'meta/gemma-like-1-2-it:free' },
];

beforeEach(() => {
  _resetLastResort();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('Gemma matching', () => {
  test('sort key reads version, then size', () => {
    expect(gemmaSortKey('gemma-4-31b-it')).toEqual({ version: 4, size: 31 });
    expect(gemmaSortKey('google/gemma-4-26b-a4b-it:free')).toEqual({ version: 4, size: 26 });
    expect(gemmaSortKey('gemma-4-e2b-it')).toEqual({ version: 4, size: 2 });
  });

  test('Google: gemma-*-*-it that can generate content, newest version then largest', () => {
    expect(matchGoogleGemma(googleModels)).toEqual([
      'gemma-4-31b-it',
      'gemma-4-26b-a4b-it',
      'gemma-4-e2b-it',
      'gemma-3-27b-it',
    ]);
  });

  test('OpenRouter: only google/gemma-*-*-it:free', () => {
    expect(matchOpenRouterGemma(openRouterModels)).toEqual([
      'google/gemma-4-31b-it:free',
      'google/gemma-4-26b-a4b-it:free',
    ]);
  });
});

describe('discoverLastResortModels', () => {
  test('Google matches first, then OpenRouter matches; no duplicate pinned entries', async () => {
    const list = await discoverLastResortModels({
      fetchGoogle: async () => googleModels.slice(0, 3),
      fetchOpenRouter: async () => openRouterModels,
    });
    expect(list.map((m) => `${m.provider}:${m.modelName}`)).toEqual([
      'gemini:gemma-4-31b-it',
      'gemini:gemma-4-26b-a4b-it',
      'openrouter:google/gemma-4-31b-it:free',
      'openrouter:google/gemma-4-26b-a4b-it:free',
    ]);
    expect(getLastResortModels().every((m) => m.fallback && m.rank === 0)).toBe(true);
  });

  test('a newer Gemma is picked up; pinned models stay at the end as backup', async () => {
    const list = await discoverLastResortModels({
      fetchGoogle: async () => [{ name: 'models/gemma-5-40b-it', supportedGenerationMethods: ['generateContent'] }],
      fetchOpenRouter: async () => [{ id: 'google/gemma-5-40b-it:free' }],
    });
    expect(list.map((m) => `${m.provider}:${m.modelName}`)).toEqual([
      'gemini:gemma-5-40b-it',
      'openrouter:google/gemma-5-40b-it:free',
      'gemini:gemma-4-31b-it',
      'openrouter:google/gemma-4-31b-it:free',
    ]);
  });

  test('a failed fetch or no match falls back to that provider\'s pinned model', async () => {
    const list = await discoverLastResortModels({
      fetchGoogle: async () => { throw new Error('timeout'); },
      fetchOpenRouter: async () => [{ id: 'google/gemma-4-31b-it' }],
    });
    expect(list.map((m) => `${m.provider}:${m.modelName}`)).toEqual([
      'gemini:gemma-4-31b-it',
      'openrouter:google/gemma-4-31b-it:free',
    ]);
  });

  test('before discovery runs, the pinned models are used', () => {
    expect(getLastResortModels().map((m) => m.modelName)).toEqual([
      'gemma-4-31b-it',
      'google/gemma-4-31b-it:free',
    ]);
  });
});
