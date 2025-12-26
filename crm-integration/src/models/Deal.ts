import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDeal extends Document {
  data: Object;
}

const DealSchema = new Schema<IDeal>(
  {
    data: Object,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IDeal>('Deal', DealSchema);
