import mongoose, { Schema } from 'mongoose';

const levelSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: ['learner', 'intern', 'junior', 'sde1', 'sde2', 'senior', 'staff'],
    },
    name: { type: String, required: true },
    order: { type: Number, required: true, unique: true },
    description: { type: String, default: '' },
    allowedPostTypes: { type: [String], default: ['mcq'] },
    levelUpConfig: {
      targetAccuracy: { type: Number, default: 0.8, min: 0.5, max: 1 },
      windowSize: { type: Number, default: 10, min: 3, max: 50 },
      requireBossPost: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const Level = mongoose.model('Level', levelSchema);
