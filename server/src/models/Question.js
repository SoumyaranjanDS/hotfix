import mongoose, { Schema } from 'mongoose';

const reactionSchema = new Schema(
  {
    persona: {
      type: String,
      enum: ['grumpy_lead', 'hype_intern', 'sarcastic_qa'],
      required: true,
    },
    onCorrect: { type: String, required: true },
    onWrong: { type: String, required: true },
  },
  { _id: false }
);

const questionSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    levelKey: {
      type: String,
      required: true,
      enum: ['learner', 'intern', 'junior', 'sde1', 'sde2', 'senior', 'staff'],
      index: true,
    },
    postType: { type: String, required: true, index: true },
    ticketTitle: { type: String, required: true, trim: true },
    prompt: { type: String, required: true, trim: true },
    code: { type: String, default: null },
    payload: { type: Schema.Types.Mixed, required: true },
    correctAnswer: { type: Schema.Types.Mixed, required: true },
    acceptedVariants: { type: [Schema.Types.Mixed], default: [] },
    explanation: { type: String, required: true },
    trap: { type: String, default: '' },
    difficulty: { type: Number, default: 1 },
    coverageMapItem: { type: String, default: '' },
    followUpWhy: {
      prompt: { type: String },
      answer: { type: String },
    },
    reactions: { type: [reactionSchema], default: [] },
    tags: { type: [String], default: [] },
    isBoss: { type: Boolean, default: false },
    stats: {
      totalAttempts: { type: Number, default: 0 },
      correctAttempts: { type: Number, default: 0 },
      calibratedDifficulty: { type: Number, default: 0.5 },
    },
    status: {
      type: String,
      enum: ['draft', 'approved', 'rejected'],
      default: 'approved',
      index: true,
    },
  },
  { timestamps: true }
);

questionSchema.index({ categoryId: 1, levelKey: 1, status: 1 });

export const Question = mongoose.model('Question', questionSchema);
