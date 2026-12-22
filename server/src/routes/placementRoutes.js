import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { Category } from '../models/Category.js';
import { Question } from '../models/Question.js';
import { User } from '../models/User.js';
import { UserLevelProgress } from '../models/UserLevelProgress.js';
import { evaluateAnswer } from '../services/feedService.js';

export const placementRouter = Router();

const submitPlacementSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      selectedAnswer: z.union([z.string(), z.number(), z.boolean()]),
    })
  ),
});

placementRouter.get('/questions', requireAuth, async (_req, res, next) => {
  try {
    const questions = await Question.find({ status: 'approved', postType: { $in: ['mcq', 'what-prints'] } })
      .populate('categoryId', 'slug name')
      .sort({ levelKey: 1 })
      .limit(5)
      .lean();

    res.json({
      questions: questions.map((q) => ({
        id: q._id.toString(),
        category: q.categoryId,
        levelKey: q.levelKey,
        postType: q.postType,
        prompt: q.prompt,
        payload: q.payload,
      })),
    });
  } catch (err) {
    next(err);
  }
});

placementRouter.post('/submit', requireAuth, validateBody(submitPlacementSchema), async (req, res, next) => {
  try {
    const { answers } = req.body;
    const ids = answers.map((a) => a.questionId);
    const questions = await Question.find({ _id: { $in: ids } }).lean();
    const qMap = new Map(questions.map((q) => [q._id.toString(), q]));

    let correctCount = 0;
    for (const ans of answers) {
      const q = qMap.get(ans.questionId);
      if (q && evaluateAnswer(q, ans.selectedAnswer)) {
        correctCount += 1;
      }
    }

    const assignedLevel = 'learner';

    const categories = await Category.find({ isActive: true }).lean();
    await Promise.all(
      categories.map((cat) =>
        UserLevelProgress.updateOne(
          { userId: req.user.sub, categoryId: cat._id },
          {
            $setOnInsert: {
              currentLevelKey: assignedLevel,
              highestUnlockedLevelKey: assignedLevel,
              recentWindow: [],
              inPracticeMode: false,
            },
          },
          { upsert: true }
        )
      )
    );

    await User.findByIdAndUpdate(req.user.sub, {
      'preferences.placementCompleted': true,
    });

    res.json({
      assignedLevel,
      correctCount,
      total: answers.length,
    });
  } catch (err) {
    next(err);
  }
});
