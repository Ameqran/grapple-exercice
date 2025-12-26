import Session, { ISession } from '../models/Session';
import { v4 as uuidv4 } from 'uuid';

export class SessionRepository {
  async create(data: Partial<ISession>): Promise<ISession> {
    const session = new Session({
      publicId: uuidv4(),
      status: 'active',
      hasUserConsentedToCRM: false,
      lastActivityAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      ...data,
    });

    return session.save();
  }

  async findByPublicId(publicId: string): Promise<ISession | null> {
    return Session.findOne({ publicId });
  }

  async findById(id: string): Promise<ISession | null> {
    return Session.findById(id);
  }

  async updateActivity(sessionId: string): Promise<void> {
    await Session.findByIdAndUpdate(sessionId, {
      lastActivityAt: new Date(),
    });
  }

  async incrementTokenUsage(
    sessionId: string,
    usage: { promptTokens: number; completionTokens: number; totalTokens: number }
  ): Promise<void> {
    await Session.findByIdAndUpdate(sessionId, {
      $inc: {
        'tokenUsage.promptTokens': usage.promptTokens,
        'tokenUsage.completionTokens': usage.completionTokens,
        'tokenUsage.totalTokens': usage.totalTokens,
      },
    });
  }

  async updateStatus(
    sessionId: string,
    status: 'active' | 'closed' | 'escalated'
  ): Promise<ISession | null> {
    return Session.findByIdAndUpdate(sessionId, { status }, { new: true });
  }

  async addCRMDetails(
    sessionId: string,
    pipedriveDealId: string,
    pipedrivePersonId: string,
    contactDetails: ISession['contactDetails']
  ): Promise<ISession | null> {
    return Session.findByIdAndUpdate(
      sessionId,
      {
        pipedriveDealId,
        pipedrivePersonId,
        hasUserConsentedToCRM: true,
        contactDetails: {
          ...contactDetails,
          consentedAt: new Date(),
        },
      },
      { new: true }
    );
  }

  async recordConsentDetails(
    sessionId: string,
    contactDetails: ISession['contactDetails']
  ): Promise<ISession | null> {
    return Session.findByIdAndUpdate(
      sessionId,
      {
        hasUserConsentedToCRM: true,
        contactDetails: {
          ...contactDetails,
          consentedAt: new Date(),
        },
      },
      { new: true }
    );
  }
}

export default new SessionRepository();
