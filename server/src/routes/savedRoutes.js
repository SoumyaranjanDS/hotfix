import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { Question } from '../models/Question.js';
import { SavedPost } from '../models/SavedPost.js';

export const savedRouter = Router();

savedRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const saved = await SavedPost.find({ userId: req.user.sub })
      .sort({ createdAt: -1 })
      .populate({
        path: 'questionId',
        populate: { path: 'categoryId', select: 'slug name icon' },
      })
      .lean();

    const items = saved
      .filter((s) => s.questionId)
      .map((s) => {
        const q = s.questionId;
        return {
          savedAt: s.createdAt,
          id: q._id.toString(),
          category: q.categoryId,
          levelKey: q.levelKey,
          postType: q.postType,
          ticketTitle: q.ticketTitle,
          prompt: q.prompt,
          code: q.code || q.payload?.code || null,
          payload: q.payload,
          explanation: q.explanation,
          correctAnswer: q.correctAnswer,
          tags: q.tags || [],
        };
      });

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

savedRouter.post('/:questionId/toggle', requireAuth, async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const exists = await Question.exists({ _id: questionId });
    if (!exists) {
      throw new AppError('Question not found', 404, 'QUESTION_NOT_FOUND');
    }

    const existing = await SavedPost.findOne({ userId: req.user.sub, questionId });
    if (existing) {
      await existing.deleteOne();
      res.json({ saved: false });
      return;
    }

    await SavedPost.create({ userId: req.user.sub, questionId });
    res.json({ saved: true });
  } catch (err) {
    next(err);
  }
});
