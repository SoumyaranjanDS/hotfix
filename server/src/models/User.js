import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
    },
    fullName: { type: String, trim: true, maxlength: 60, default: '' },
    passwordHash: { type: String, select: false },
    avatarUrl: { type: String, default: undefined },
    googleId: { type: String, sparse: true, index: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    preferences: {
      theme: { type: String, enum: ['dark', 'light', 'system'], default: 'dark' },
      dailyLimitMinutes: { type: Number, default: 10, min: 3, max: 120 },
      placementCompleted: { type: Boolean, default: false },
      onboardingCompleted: { type: Boolean, default: false },
    },
    gamification: {
      totalXp: { type: Number, default: 0, min: 0 },
      currentStreak: { type: Number, default: 0, min: 0 },
      longestStreak: { type: Number, default: 0, min: 0 },
      lastActiveDate: { type: Date, default: null },
      badges: [
        {
          id: { type: String, required: true },
          earnedAt: { type: Date, default: Date.now },
        },
      ],
    },
    extensibleMeta: {
      leagueId: { type: Schema.Types.ObjectId, default: undefined },
      squadId: { type: Schema.Types.ObjectId, default: undefined },
    },
    isBanned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
