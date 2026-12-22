import { Router } from 'express';
import { Types } from 'mongoose';
import { requireAuth } from '../middleware/auth.js';
import { Attempt } from '../models/Attempt.js';
import { Category } from '../models/Category.js';
import { Level } from '../models/Level.js';
import { Question } from '../models/Question.js';
import { User } from '../models/User.js';
import { UserLevelProgress } from '../models/UserLevelProgress.js';
import { getXpLevelInfo } from '../services/gamificationService.js';
import { getLevelOrder, LEVEL_ORDER, MIN_LEVEL_CUTOFF_PCT, MIN_LEVEL_CUTOFF_RATIO } from '../services/levelService.js';

export const progressRouter = Router();

progressRouter.get('/overview', requireAuth, async (req, res, next) => {
  try {
    const userObjectId = new Types.ObjectId(req.user.sub);
    const [categories, levels, progressDocs, questionCounts, solvedCounts, userDoc] = await Promise.all([
      Category.find({ isActive: true }).sort({ order: 1 }).lean(),
      Level.find().sort({ order: 1 }).lean(),
      UserLevelProgress.find({ userId: req.user.sub }).lean(),
      Question.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: { categoryId: '$categoryId', levelKey: '$levelKey' }, count: { $sum: 1 } } },
      ]),
      Attempt.aggregate([
        { $match: { userId: userObjectId, isCorrect: true } },
        { $group: { _id: { categoryId: '$categoryId', levelKey: '$levelKey', questionId: '$questionId' } } },
        { $group: { _id: { categoryId: '$_id.categoryId', levelKey: '$_id.levelKey' }, solved: { $sum: 1 } } },
      ]),
      User.findById(req.user.sub).select('gamification').lean(),
    ]);

    const levelOrderMap = new Map(levels.map((l) => [l.key, l.order]));
    const progressByCategory = new Map(
      progressDocs.map((p) => [p.categoryId.toString(), p])
    );
    const countMap = new Map(
      questionCounts.map((q) => [`${q._id.categoryId.toString()}:${q._id.levelKey}`, q.count])
    );
    const solvedMap = new Map(
      solvedCounts.map((s) => [`${s._id.categoryId.toString()}:${s._id.levelKey}`, s.solved])
    );

    let maxUnlockedIdx = 0;
    for (const p of progressDocs) {
      const idx = Math.max(
        getLevelOrder(p.highestUnlockedLevelKey || 'learner'),
        getLevelOrder(p.currentLevelKey || 'learner')
      );
      if (idx > maxUnlockedIdx) maxUnlockedIdx = idx;
    }

    const categoryCards = categories.map((cat) => {
      const catId = cat._id.toString();
      const prog = progressByCategory.get(catId);
      const currentLevelKey = prog?.currentLevelKey || 'learner';
      const highestUnlockedKey = prog?.highestUnlockedLevelKey || currentLevelKey;
      const unlockedOrder = Math.max(
        levelOrderMap.get(highestUnlockedKey) || 1,
        levelOrderMap.get(currentLevelKey) || 1
      );

      const levelItems = levels.map((lvl) => {
        const questionCount = countMap.get(`${catId}:${lvl.key}`) || 0;
        const solvedCount = solvedMap.get(`${catId}:${lvl.key}`) || 0;
        const requiredSolved = questionCount > 0 ? Math.ceil(questionCount * MIN_LEVEL_CUTOFF_RATIO) : 0;
        const solvedPct =
          questionCount > 0 ? Math.min(100, Math.round((solvedCount / questionCount) * 100)) : 0;

        return {
          key: lvl.key,
          name: lvl.name,
          order: lvl.order,
          description: lvl.description,
          unlocked: lvl.order <= unlockedOrder,
          isCurrent: lvl.key === currentLevelKey,
          questionCount,
          solvedCount,
          requiredSolved,
          solvedPct,
          requiredPct: MIN_LEVEL_CUTOFF_PCT,
          meetsCutoff: questionCount > 0 && solvedCount >= requiredSolved,
        };
      });

      return {
        id: catId,
        slug: cat.slug,
        name: cat.name,
        icon: cat.icon,
        description: cat.description,
        currentLevelKey,
        highestUnlockedLevelKey: highestUnlockedKey,
        inPracticeMode: prog?.inPracticeMode || false,
        categoryXp: prog?.categoryXp || 0,
        levels: levelItems,
      };
    });

    const highestUnlockedLevelKey = LEVEL_ORDER[maxUnlockedIdx] || 'learner';
    const currentLevelTotalQuestions = categories.reduce(
      (sum, cat) => sum + (countMap.get(`${cat._id.toString()}:${highestUnlockedLevelKey}`) || 0),
      0
    );
    const currentLevelSolved = categories.reduce(
      (sum, cat) => sum + (solvedMap.get(`${cat._id.toString()}:${highestUnlockedLevelKey}`) || 0),
      0
    );
    const overallSolvedPct =
      currentLevelTotalQuestions > 0
        ? Math.min(100, Math.round((currentLevelSolved / currentLevelTotalQuestions) * 100))
        : 0;

    res.json({
      categories: categoryCards,
      highestUnlockedLevelKey,
      requiredCutoffPct: MIN_LEVEL_CUTOFF_PCT,
      overallProgress: {
        levelKey: highestUnlockedLevelKey,
        solvedCount: currentLevelSolved,
        totalQuestions: currentLevelTotalQuestions,
        solvedPct: overallSolvedPct,
        requiredPct: MIN_LEVEL_CUTOFF_PCT,
      },
      xpInfo: getXpLevelInfo(userDoc?.gamification?.totalXp ?? 0),
    });
  } catch (err) {
    next(err);
  }
});
