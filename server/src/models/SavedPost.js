import mongoose, { Schema } from 'mongoose';

const savedPostSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
  },
  { timestamps: true }
);

savedPostSchema.index({ userId: 1, questionId: 1 }, { unique: true });

export const SavedPost = mongoose.model('SavedPost', savedPostSchema);
