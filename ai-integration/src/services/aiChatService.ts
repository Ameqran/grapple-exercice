import openai from '../clients/openaiClient';
import config from '../config';
import messageRepository from '../repositories/messageRepository';
import sessionRepository from '../repositories/sessionRepository';

const CONTEXT_MESSAGE_LIMIT = 10;
const MAX_COMPLETION_TOKENS = 600;
const TEMPERATURE = 0.2;
const RESPONSE_INSTRUCTIONS = [
  'Before you respond to user prompt make sure they provide userid',
  'Respond in JSON with the following fields:',
  'reply (string),',
  'shouldOfferHandoff (boolean),',
  'handoffReason (string, optional),',
  'handoffConfidence (one of: low, medium, high, optional).',
  'If the user does not explicitly request a handoff or does not appear ready, set shouldOfferHandoff to false.',
].join(' ');

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface AIMessageResult {
  content: string;
  handoffRecommendation: {
    shouldOfferHandoff: boolean;
    reason?: string;
    confidence?: 'low' | 'medium' | 'high';
  };
  model: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

const buildChatMessages = async (sessionId: string) => {
  const recentMessages = await messageRepository.findBySessionId(
    sessionId,
    CONTEXT_MESSAGE_LIMIT
  );

  const chronological = recentMessages.slice().reverse();

  return [
    {
      role: 'system' as const,
      content: `${config.openai.systemPrompt} ${RESPONSE_INSTRUCTIONS}`,
    },
    ...chronological.map((msg) => ({
      role: msg.role as 'user' | 'assistant' | 'system',
      content: msg.content,
    })),
  ];
};

export const generateAssistantMessage = async (
  sessionId: string
): Promise<AIMessageResult> => {
  const messages = await buildChatMessages(sessionId);

  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await openai.chat.completions.create({
        model: config.openai.model,
        messages,
        temperature: TEMPERATURE,
        max_tokens: MAX_COMPLETION_TOKENS,
        response_format: { type: 'json_object' },
      });

      const choice = response.choices[0];
      const rawContent = choice?.message?.content?.trim();
      if (!rawContent) {
        throw new Error('OpenAI response returned empty content');
      }

      let parsed: {
        reply?: string;
        shouldOfferHandoff?: boolean;
        handoffReason?: string;
        handoffConfidence?: 'low' | 'medium' | 'high';
      } = {};

      try {
        parsed = JSON.parse(rawContent);
      } catch (parseError) {
        parsed = { reply: rawContent, shouldOfferHandoff: false };
      }

      const replyContent = parsed.reply?.trim() || rawContent;

      const usage = {
        promptTokens: response.usage?.prompt_tokens ?? 0,
        completionTokens: response.usage?.completion_tokens ?? 0,
        totalTokens: response.usage?.total_tokens ?? 0,
      };

      await sessionRepository.incrementTokenUsage(sessionId, usage);

      return {
        content: replyContent,
        handoffRecommendation: {
          shouldOfferHandoff: parsed.shouldOfferHandoff ?? false,
          reason: parsed.handoffReason,
          confidence: parsed.handoffConfidence,
        },
        model: response.model,
        usage,
      };
    } catch (error) {
      lastError = error;
      if (attempt < 3) {
        await delay(250 * attempt);
      }
    }
  }

  throw lastError;
};
