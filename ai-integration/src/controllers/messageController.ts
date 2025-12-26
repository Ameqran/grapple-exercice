import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/sessionAuth';
import messageRepository from '../repositories/messageRepository';
import sessionRepository from '../repositories/sessionRepository';
import { generateAssistantMessage } from '../services/aiChatService';

export const listMessages = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = req.session;
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'The session no longer exists',
      });
    }

    const limit = parseInt(req.query.limit as string, 10) || 50;
    const cursor = req.query.cursor as string;

    const messages = await messageRepository.findBySessionId(
      session._id.toString(),
      limit + 1,
      cursor
    );

    const hasMore = messages.length > limit;
    const returnMessages = hasMore ? messages.slice(0, limit) : messages;

    res.json({
      messages: returnMessages.map((msg) => ({
        id: msg._id.toString(),
        role: msg.role,
        content: msg.content,
        metadata: msg.metadata,
        createdAt: msg.createdAt,
      })),
      nextCursor: hasMore
        ? returnMessages[returnMessages.length - 1]._id.toString()
        : null,
      hasMore,
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = req.session;
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'The session no longer exists',
      });
    }

    const { content } = req.body;

    const userMessage = await messageRepository.create({
      sessionId: session._id,
      role: 'user',
      content,
    });

    await sessionRepository.updateActivity(session._id.toString());

    const aiResponse = await generateAssistantMessage(session._id.toString());

    const assistantMessage = await messageRepository.create({
      sessionId: session._id,
      role: 'assistant',
      content: aiResponse.content,
      metadata: {
        model: aiResponse.model,
        tokensUsed: aiResponse.usage?.totalTokens,
        promptTokens: aiResponse.usage?.promptTokens,
        completionTokens: aiResponse.usage?.completionTokens,
        handoffRecommendation: aiResponse.handoffRecommendation,
      },
    });

    res.status(201).json({
      userMessage: {
        id: userMessage._id.toString(),
        role: userMessage.role,
        content: userMessage.content,
        createdAt: userMessage.createdAt,
      },
      assistantMessage: {
        id: assistantMessage._id.toString(),
        role: assistantMessage.role,
        content: assistantMessage.content,
        metadata: assistantMessage.metadata,
        createdAt: assistantMessage.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const exportTranscript = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = req.session;
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'The session no longer exists',
      });
    }

    const format = (req.query.format as string) || 'json';
    const messages = await messageRepository.findAllBySessionId(
      session._id.toString()
    );

    if (format === 'markdown') {
      const transcript = messages
        .map((msg) => `**${msg.role}**: ${msg.content}`)
        .join('\n\n');

      return res.json({
        format,
        transcript,
        messageCount: messages.length,
      });
    }

    return res.json({
      format: 'json',
      messages: messages.map((msg) => ({
        id: msg._id.toString(),
        role: msg.role,
        content: msg.content,
        metadata: msg.metadata,
        createdAt: msg.createdAt,
      })),
      messageCount: messages.length,
    });
  } catch (error) {
    next(error);
  }
};
