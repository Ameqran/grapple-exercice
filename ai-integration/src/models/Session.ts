import mongoose, { Schema, Document } from 'mongoose';

export interface IContactDetails {
  fullName: string;
  email: string;
  phone: string;
  consentedAt: Date;
  consentVersion?: string;
  consentText?: string;
}

export interface ISessionMetadata {
  ipAddress?: string;
  userAgent?: string;
  country?: string;
}

export interface ISessionTokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}
export interface ISession extends Document {
  publicId: string;
  userId?: string;
  status: 'active' | 'closed' | 'escalated';
  pipedriveDealId?: string;
  pipedrivePersonId?: string;
  hasUserConsentedToCRM: boolean;
  contactDetails?: IContactDetails;
  caseType?: 'employment' | 'insurance' | 'airline' | 'other';
  metadata: ISessionMetadata;
  tokenUsage?: ISessionTokenUsage;
  createdAt: Date;
  updatedAt: Date;
  lastActivityAt: Date;
  expiresAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: String,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'escalated'],
      default: 'active',
      index: true,
    },
    pipedriveDealId: String,
    pipedrivePersonId: String,
    hasUserConsentedToCRM: {
      type: Boolean,
      default: false,
    },
    contactDetails: {
      fullName: String,
      email: String,
      phone: String,
      consentedAt: Date,
      consentVersion: String,
      consentText: String,
    },
    caseType: {
      type: String,
      enum: ['employment', 'insurance', 'airline', 'other'],
    },
    metadata: {
      ipAddress: String,
      userAgent: String,
      country: String,
    },
    tokenUsage: {
      promptTokens: {
        type: Number,
        default: 0,
      },
      completionTokens: {
        type: Number,
        default: 0,
      },
      totalTokens: {
        type: Number,
        default: 0,
      },
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    expiresAt: {
      type: Date,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
SessionSchema.index({ userId: 1, status: 1 });

export default mongoose.model<ISession>('Session', SessionSchema);
