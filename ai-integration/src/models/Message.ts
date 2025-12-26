import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IMessageMetadata {
  model?: string;
  tokensUsed?: number;
  promptTokens?: number;
  completionTokens?: number;
  claimStrength?: 'weak' | 'medium' | 'strong';
  riskFactors?: string[];
  recommendedActions?: string[];
  handoffRecommendation?: {
    shouldOfferHandoff: boolean;
    reason?: string;
    confidence?: 'low' | 'medium' | 'high';
  };
}

export interface IMessage extends Document {
  sessionId: Types.ObjectId;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: IMessageMetadata;
  createdAt: Date;
  editedAt?: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    metadata: {
      model: String,
      tokensUsed: Number,
      promptTokens: Number,
      completionTokens: Number,
      claimStrength: {
        type: String,
        enum: ['weak', 'medium', 'strong'],
      },
      riskFactors: [String],
      recommendedActions: [String],
      handoffRecommendation: {
        shouldOfferHandoff: Boolean,
        reason: String,
        confidence: {
          type: String,
          enum: ['low', 'medium', 'high'],
        },
      },
    },
    editedAt: Date,
  },
  {
    timestamps: true,
  }
);

MessageSchema.index({ sessionId: 1, createdAt: -1 });

export default mongoose.model<IMessage>('Message', MessageSchema);
