import mongoose, { Schema } from 'mongoose';

const attemptSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    levelKey: {
      type: String,
      required: true,
      enum: ['learner', 'intern', 'junior', 'sde1', 'sde2', 'senior', 'staff'],
    },
    isCorrect: { type: Boolean, required: true },
    selectedAnswer: { type: Schema.Types.Mixed, required: true },
    xpEarned: { type: Number, default: 0 },
    comboCount: { type: Number, default: 0 },
    spacedRepetition: {
      nextReviewAt: { type: Date, default: Date.now, index: true },
      intervalDays: { type: Number, default: 1 },
      easeFactor: { type: Number, default: 2.5 },
      repetitions: { type: Number, default: 0 },
    },
    clientSyncId: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

attemptSchema.index({ userId: 1, questionId: 1, createdAt: -1 });
attemptSchema.index({ userId: 1, categoryId: 1, levelKey: 1, isCorrect: 1 });

export const Attempt = mongoose.model('Attempt', attemptSchema);
