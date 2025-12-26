import Message, { IMessage } from '../models/Message';
import { Types } from 'mongoose';

export class MessageRepository {
  async create(data: Partial<IMessage>): Promise<IMessage> {
    const message = new Message(data);
    return message.save();
  }

  async findBySessionId(
    sessionId: string,
    limit: number = 50,
    cursor?: string
  ): Promise<IMessage[]> {
    const query: Record<string, unknown> = {
      sessionId: new Types.ObjectId(sessionId),
    };

    if (cursor) {
      query._id = { $lt: new Types.ObjectId(cursor) };
    }

    return Message.find(query).sort({ createdAt: -1 }).limit(limit);
  }

  async countBySessionId(sessionId: string): Promise<number> {
    return Message.countDocuments({
      sessionId: new Types.ObjectId(sessionId),
    });
  }

  async getLastMessage(sessionId: string): Promise<IMessage | null> {
    return Message.findOne({
      sessionId: new Types.ObjectId(sessionId),
    }).sort({ createdAt: -1 });
  }

  async findAllBySessionId(sessionId: string): Promise<IMessage[]> {
    return Message.find({
      sessionId: new Types.ObjectId(sessionId),
    }).sort({ createdAt: 1 });
  }
}

export default new MessageRepository();
