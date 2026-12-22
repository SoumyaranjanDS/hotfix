import mongoose, { Schema } from 'mongoose';

const userLevelProgressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    currentLevelKey: {
      type: String,
      enum: ['learner', 'intern', 'junior', 'sde1', 'sde2', 'senior', 'staff'],
      default: 'learner',
    },
    highestUnlockedLevelKey: {
      type: String,
      enum: ['learner', 'intern', 'junior', 'sde1', 'sde2', 'senior', 'staff'],
      default: 'learner',
    },
    inPracticeMode: { type: Boolean, default: false },
    recentWindow: { type: [Boolean], default: [] },
    bossPassed: { type: Boolean, default: false },
    totalAttempts: { type: Number, default: 0 },
    totalCorrect: { type: Number, default: 0 },
    categoryXp: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userLevelProgressSchema.index({ userId: 1, categoryId: 1 }, { unique: true });

export const UserLevelProgress = mongoose.model('UserLevelProgress', userLevelProgressSchema);
