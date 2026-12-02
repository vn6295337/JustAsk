import Groq from 'groq-sdk';
import { getApiKey } from '../utils/supabase.js';
import config from '../config.js';
import { ProviderError, toProviderError } from '../utils/errors.js';

let groqClient = null;

/**
 * Initialize Groq client
 */
const initializeGroq = async () => {
  try {
    const apiKey = await getApiKey('groq');
    groqClient = new Groq({ apiKey });
    return groqClient;
  } catch (error) {
    console.error('Failed to initialize Groq:', error.message);
    throw error;
  }
};

/**
 * Call Groq API
 * @param {string} query - User query
 * @param {string} modelOverride - Model to call (required)
 * @returns {Promise<{response: string, model: string, usage: object}>}
 */
export const callGroq = async (query, modelOverride = null) => {
  try {
    if (!groqClient) {
      await initializeGroq();
    }

    const model = modelOverride;
    if (!model) throw new ProviderError('groq', 'No model name given', 400);

    // Reduce max_tokens for compound models (they have stricter limits)
    const maxTokens = (model && model.includes('compound')) ? 1024 : 2048;

    const message = await groqClient.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: query,
        },
      ],
      model: model,
      temperature: 0.7,
      max_tokens: maxTokens,
    }, { timeout: config.responseTimeouts.groq });

    // Extract response text
    const choice = message.choices?.[0];
    const response = (choice?.message?.content || '').trim();
    if (!response) {
      throw new ProviderError(
        'groq',
        `Empty completion (${choice?.finish_reason || 'empty'})`,
        502
      );
    }

    return {
      response,
      model: model,
      provider: 'groq',
      usage: {
        promptTokens: message.usage?.prompt_tokens || 0,
        completionTokens: message.usage?.completion_tokens || 0,
        totalTokens: message.usage?.total_tokens || 0,
      },
    };
  } catch (error) {
    console.error('Groq API error:', error.message);
    throw toProviderError('groq', error);
  }
};

export default {
  callGroq,
};
