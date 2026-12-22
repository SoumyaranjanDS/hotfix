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

progressRouter.get('/public-stats', async (_req, res, next) => {
  try {
    const [categories, byCategory, byLevel] = await Promise.all([
      Category.find({ isActive: true }).sort({ order: 1 }).select('slug name').lean(),
      Question.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
      ]),
      Question.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: '$levelKey', count: { $sum: 1 } } },
      ]),
    ]);

    const catCountMap = new Map(
      byCategory.map((row) => [row._id?.toString(), row.count])
    );

    const categoryStats = categories.map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      count: catCountMap.get(cat._id.toString()) || 0,
    }));

    const totalQuestions = categoryStats.reduce((sum, c) => sum + c.count, 0);

    res.json({
      totalQuestions,
      categories: categoryStats,
      levels: byLevel.map((row) => ({ key: row._id, count: row.count })),
    });
  } catch (err) {
    next(err);
  }
});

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
          unlocked: true,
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

    const userTotalXp = userDoc?.gamification?.totalXp ?? 0;
    const [higherXpCount, totalActiveUsers] = await Promise.all([
      User.countDocuments({
        isBanned: { $ne: true },
        role: { $ne: 'admin' },
        'gamification.totalXp': { $gt: userTotalXp },
      }),
      User.countDocuments({ isBanned: { $ne: true }, role: { $ne: 'admin' } }),
    ]);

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
      xpInfo: getXpLevelInfo(userTotalXp),
      userRank: {
        rank: higherXpCount + 1,
        totalUsers: Math.max(1, totalActiveUsers),
      },
    });
  } catch (err) {
    next(err);
  }
});

progressRouter.get('/leaderboard', requireAuth, async (req, res, next) => {
  try {
    const normalUserFilter = { isBanned: { $ne: true }, role: { $ne: 'admin' } };
    const [topUsers, solvedAgg, currentUser, totalUsers] = await Promise.all([
      User.find(normalUserFilter)
        .sort({ 'gamification.totalXp': -1, 'gamification.currentStreak': -1, createdAt: 1 })
        .limit(50)
        .select('username fullName avatarUrl gamification')
        .lean(),
      Attempt.aggregate([
        { $match: { isCorrect: true } },
        { $group: { _id: { userId: '$userId', questionId: '$questionId' } } },
        { $group: { _id: '$_id.userId', solvedCount: { $sum: 1 } } },
      ]),
      User.findById(req.user.sub).select('username fullName avatarUrl role gamification').lean(),
      User.countDocuments(normalUserFilter),
    ]);

    const solvedByUser = new Map(solvedAgg.map((s) => [s._id.toString(), s.solvedCount]));

    const entries = topUsers.map((u, idx) => {
      const id = u._id.toString();
      const totalXp = u.gamification?.totalXp ?? 0;
      const xpInfo = getXpLevelInfo(totalXp);
      return {
        rank: idx + 1,
        id,
        username: u.username,
        fullName: u.fullName || '',
        avatarUrl: u.avatarUrl || null,
        totalXp,
        xpLevel: xpInfo.xpLevel,
        currentStreak: u.gamification?.currentStreak ?? 0,
        solvedCount: solvedByUser.get(id) || 0,
        isCurrentUser: id === req.user.sub,
      };
    });

    const myXp = currentUser?.gamification?.totalXp ?? 0;
    const myRankIdx = entries.findIndex((e) => e.isCurrentUser);
    const higherCount =
      myRankIdx !== -1
        ? myRankIdx
        : await User.countDocuments({ ...normalUserFilter, 'gamification.totalXp': { $gt: myXp } });

    res.json({
      entries,
      currentUserRank: {
        rank: higherCount + 1,
        totalUsers: Math.max(1, totalUsers),
        totalXp: myXp,
        xpLevel: getXpLevelInfo(myXp).xpLevel,
        currentStreak: currentUser?.gamification?.currentStreak ?? 0,
        solvedCount: solvedByUser.get(req.user.sub) || 0,
      },
    });
  } catch (err) {
    next(err);
  }
});

progressRouter.get('/solved', requireAuth, async (req, res, next) => {
  try {
    const userObjectId = new Types.ObjectId(req.user.sub);
    const { category, level, limit = '30', skip = '0' } = req.query;

    const match = { userId: userObjectId, isCorrect: true };
    if (level && level !== 'all') {
      match.levelKey = String(level);
    }
    if (category && category !== 'all') {
      const catDoc = await Category.findOne({ slug: String(category).toLowerCase() }).lean();
      if (catDoc) match.categoryId = catDoc._id;
    }

    const limitNum = Math.min(100, Math.max(1, Number(limit) || 30));
    const skipNum = Math.max(0, Number(skip) || 0);

    const [grouped, totalResult] = await Promise.all([
      Attempt.aggregate([
        { $match: match },
        {
          $group: {
            _id: '$questionId',
            solvedAt: { $max: '$createdAt' },
            xpEarned: { $max: '$xpEarned' },
            attempts: { $sum: 1 },
          },
        },
        { $sort: { solvedAt: -1 } },
        { $skip: skipNum },
        { $limit: limitNum },
      ]),
      Attempt.aggregate([
        { $match: match },
        { $group: { _id: '$questionId' } },
        { $count: 'total' },
      ]),
    ]);

    const questionIds = grouped.map((g) => g._id);
    const questions = await Question.find({ _id: { $in: questionIds } })
      .populate('categoryId', 'slug name icon')
      .lean();
    const qMap = new Map(questions.map((q) => [q._id.toString(), q]));

    const items = grouped
      .map((g) => {
        const q = qMap.get(g._id.toString());
        if (!q) return null;
        return {
          id: q._id.toString(),
          solvedAt: g.solvedAt,
          xpEarned: g.xpEarned,
          attempts: g.attempts,
          category: q.categoryId,
          levelKey: q.levelKey,
          postType: q.postType,
          ticketTitle: q.ticketTitle,
          prompt: q.prompt,
          code: q.code || q.payload?.code || null,
          payload: q.payload,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          tags: q.tags || [],
        };
      })
      .filter(Boolean);

    res.json({
      items,
      total: totalResult[0]?.total || 0,
    });
  } catch (err) {
    next(err);
  }
});
