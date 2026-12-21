import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Category } from '../models/Category.js';
import { Level } from '../models/Level.js';
import { Question } from '../models/Question.js';
import { UserLevelProgress } from '../models/UserLevelProgress.js';

export const progressRouter = Router();

progressRouter.get('/overview', requireAuth, async (req, res, next) => {
  try {
    const [categories, levels, progressDocs, questionCounts] = await Promise.all([
      Category.find({ isActive: true }).sort({ order: 1 }).lean(),
      Level.find().sort({ order: 1 }).lean(),
      UserLevelProgress.find({ userId: req.user.sub }).lean(),
      Question.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: { categoryId: '$categoryId', levelKey: '$levelKey' }, count: { $sum: 1 } } },
      ]),
    ]);

    const levelOrderMap = new Map(levels.map((l) => [l.key, l.order]));
    const progressByCategory = new Map(
      progressDocs.map((p) => [p.categoryId.toString(), p])
    );
    const countMap = new Map(
      questionCounts.map((q) => [`${q._id.categoryId.toString()}:${q._id.levelKey}`, q.count])
    );

    const categoryCards = categories.map((cat) => {
      const catId = cat._id.toString();
      const prog = progressByCategory.get(catId);
      const currentLevelKey = prog?.currentLevelKey || 'learner';
      const unlockedOrder = levelOrderMap.get(currentLevelKey) || 1;

      const levelItems = levels.map((lvl) => ({
        key: lvl.key,
        name: lvl.name,
        order: lvl.order,
        description: lvl.description,
        unlocked: lvl.order <= unlockedOrder,
        isCurrent: lvl.key === currentLevelKey,
        questionCount: countMap.get(`${catId}:${lvl.key}`) || 0,
      }));

      return {
        id: catId,
        slug: cat.slug,
        name: cat.name,
        icon: cat.icon,
        description: cat.description,
        currentLevelKey,
        inPracticeMode: prog?.inPracticeMode || false,
        categoryXp: prog?.categoryXp || 0,
        levels: levelItems,
      };
    });

    res.json({ categories: categoryCards });
  } catch (err) {
    next(err);
  }
});
