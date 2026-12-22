import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';
import { Attempt } from '../models/Attempt.js';
import { Category } from '../models/Category.js';
import { Level } from '../models/Level.js';
import { Question } from '../models/Question.js';
import { SavedPost } from '../models/SavedPost.js';
import { User } from '../models/User.js';
import { UserLevelProgress } from '../models/UserLevelProgress.js';
import { evaluateAnswer, pickReaction } from '../services/feedService.js';
import { calculateXp, getXpLevelInfo, updateStreakState } from '../services/gamificationService.js';
import {
  computeNextReview,
  evaluateProgressUpdate,
  getLevelOrder,
  getNextLevelKey,
  LEVEL_ORDER,
  MIN_LEVEL_CUTOFF_PCT,
  MIN_LEVEL_CUTOFF_RATIO,
} from '../services/levelService.js';

export const feedRouter = Router();

const checkAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedAnswer: z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.array(z.any()),
    z.record(z.string(), z.any()),
  ]),
  comboCount: z.number().int().min(0).optional().default(0),
});

async function buildProgressSnapshot(userId, categoryDoc) {
  if (!categoryDoc) return null;
  const prog = await UserLevelProgress.findOne({ userId, categoryId: categoryDoc._id }).lean();
  const currentLevelKey = prog?.currentLevelKey || 'learner';
  const highestUnlockedLevelKey = prog?.highestUnlockedLevelKey || currentLevelKey;
  const [levelDoc, totalQuestions, solvedIds] = await Promise.all([
    Level.findOne({ key: currentLevelKey }).lean(),
    Question.countDocuments({ categoryId: categoryDoc._id, levelKey: currentLevelKey, status: 'approved' }),
    Attempt.distinct('questionId', {
      userId,
      categoryId: categoryDoc._id,
      levelKey: currentLevelKey,
      isCorrect: true,
    }),
  ]);

  const windowSize = levelDoc?.levelUpConfig?.windowSize ?? 8;
  const targetAccuracy = levelDoc?.levelUpConfig?.targetAccuracy ?? 0.8;
  const recentWindow = prog?.recentWindow || [];
  const correctCount = recentWindow.filter(Boolean).length;
  const accuracy = recentWindow.length > 0 ? Math.round((correctCount / recentWindow.length) * 100) : 0;

  const solvedCount = solvedIds.length;
  const requiredSolved = totalQuestions > 0 ? Math.ceil(totalQuestions * MIN_LEVEL_CUTOFF_RATIO) : 0;
  const solvedPct = totalQuestions > 0 ? Math.min(100, Math.round((solvedCount / totalQuestions) * 100)) : 0;
  const meetsCutoff = totalQuestions > 0 && solvedCount >= requiredSolved;

  return {
    categorySlug: categoryDoc.slug,
    categoryName: categoryDoc.name,
    currentLevelKey,
    highestUnlockedLevelKey,
    nextLevelKey: getNextLevelKey(currentLevelKey),
    windowCount: recentWindow.length,
    windowSize,
    accuracy,
    solvedCount,
    totalQuestions,
    requiredSolved,
    solvedPct,
    requiredPct: MIN_LEVEL_CUTOFF_PCT,
    meetsCutoff,
    readyForBoss:
      Boolean(getNextLevelKey(currentLevelKey)) &&
      meetsCutoff &&
      recentWindow.length >= windowSize &&
      accuracy / 100 >= targetAccuracy,
    inPracticeMode: prog?.inPracticeMode || false,
  };
}

feedRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const { category, level, exclude, includeSolved } = req.query;
    const filter = { status: 'approved' };
    let activeCategoryDoc = null;

    if (category && category !== 'all') {
      activeCategoryDoc = await Category.findOne({ slug: String(category).toLowerCase() }).lean();
      if (activeCategoryDoc) {
        filter.categoryId = activeCategoryDoc._id;
      }
    }

    const progressDocs = await UserLevelProgress.find({ userId: req.user.sub }).lean();
    let maxUnlockedIdx = 0;
    if (activeCategoryDoc) {
      const catProg = progressDocs.find(
        (p) => p.categoryId.toString() === activeCategoryDoc._id.toString()
      );
      maxUnlockedIdx = Math.max(
        getLevelOrder(catProg?.highestUnlockedLevelKey || 'learner'),
        getLevelOrder(catProg?.currentLevelKey || 'learner')
      );
    } else {
      for (const p of progressDocs) {
        const idx = Math.max(
          getLevelOrder(p.highestUnlockedLevelKey || 'learner'),
          getLevelOrder(p.currentLevelKey || 'learner')
        );
        if (idx > maxUnlockedIdx) maxUnlockedIdx = idx;
      }
    }

    const unlockedLevels = LEVEL_ORDER.slice(0, maxUnlockedIdx + 1);
    if (level && level !== 'all') {
      const reqLevel = String(level);
      if (getLevelOrder(reqLevel) > maxUnlockedIdx) {
        filter.levelKey = '__locked__';
      } else {
        filter.levelKey = reqLevel;
      }
    } else {
      filter.levelKey = { $in: unlockedLevels };
    }

    const excludeIds = String(exclude || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^[0-9a-fA-F]{24}$/.test(s));

    const solvedObjectIds =
      includeSolved === '1'
        ? []
        : await Attempt.distinct('questionId', {
            userId: req.user.sub,
            isCorrect: true,
          });

    const matchStage = { ...filter, isBoss: { $ne: true } };
    const { Types } = await import('mongoose');
    const excludedObjectIds = [
      ...solvedObjectIds,
      ...excludeIds.map((id) => new Types.ObjectId(id)),
    ];
    if (excludedObjectIds.length > 0) {
      matchStage._id = { $nin: excludedObjectIds };
    }

    const isInitialBatch = excludeIds.length === 0;
    const bossMatch = { ...filter, isBoss: true };
    if (solvedObjectIds.length > 0) {
      bossMatch._id = { $nin: solvedObjectIds };
    }

    const [sampledRegular, bossDocs, remainingCount, savedDocs, categories] = await Promise.all([
      Question.aggregate([
        { $match: matchStage },
        { $sample: { size: 24 } },
      ]),
      isInitialBatch ? Question.find(bossMatch).limit(2).lean() : Promise.resolve([]),
      Question.countDocuments(matchStage),
      SavedPost.find({ userId: req.user.sub }).select('questionId').lean(),
      Category.find({ isActive: true }).sort({ order: 1 }).select('slug name icon').lean(),
    ]);

    const rawQuestions = [...sampledRegular, ...bossDocs];
    const hasMore = remainingCount > sampledRegular.length;
    const catMap = new Map(categories.map((c) => [c._id.toString(), c]));

    const fallbackCatDoc =
      activeCategoryDoc ||
      (categories.length > 0 ? await Category.findOne({ slug: categories[0].slug }).lean() : null);

    const levelProgress = await buildProgressSnapshot(req.user.sub, fallbackCatDoc);
    const savedSet = new Set(savedDocs.map((s) => s.questionId.toString()));

    const posts = rawQuestions.map((q) => ({
      id: q._id.toString(),
      category: catMap.get(q.categoryId?.toString()) || q.categoryId,
      levelKey: q.levelKey,
      postType: q.postType,
      ticketTitle: q.ticketTitle,
      prompt: q.prompt,
      code: q.code || null,
      payload: q.payload,
      tags: q.tags,
      isBoss: q.isBoss,
      isSaved: savedSet.has(q._id.toString()),
      correctAnswer: q.correctAnswer,
      acceptedVariants: q.acceptedVariants || [],
      explanation: q.explanation,
      trap: q.trap || '',
      followUpWhy: q.followUpWhy || null,
      reactions: q.reactions || [],
    }));

    res.json({ posts, categories, levelProgress, hasMore });
  } catch (err) {
    next(err);
  }
});

feedRouter.post('/check', requireAuth, validateBody(checkAnswerSchema), async (req, res, next) => {
  try {
    const { questionId, selectedAnswer, comboCount } = req.body;
    const question = await Question.findById(questionId).lean();
    if (!question) {
      throw new AppError('Question not found', 404, 'QUESTION_NOT_FOUND');
    }

    const isCorrect = evaluateAnswer(question, selectedAnswer);
    const reaction = pickReaction(question, isCorrect);

    const alreadySolved = isCorrect
      ? Boolean(
          await Attempt.exists({
            userId: req.user.sub,
            questionId: question._id,
            isCorrect: true,
          })
        )
      : false;

    const xpEarned = calculateXp(isCorrect, comboCount, {
      levelKey: question.levelKey,
      postType: question.postType,
      isRepeat: alreadySolved,
    });

    // 1. Spaced repetition & Attempt log
    const lastAttempt = await Attempt.findOne({
      userId: req.user.sub,
      questionId: question._id,
    })
      .sort({ createdAt: -1 })
      .lean();
    const spacedRepetition = computeNextReview(lastAttempt?.spacedRepetition, isCorrect);

    await Attempt.create({
      userId: req.user.sub,
      questionId: question._id,
      categoryId: question.categoryId,
      levelKey: question.levelKey,
      isCorrect,
      selectedAnswer,
      xpEarned,
      comboCount,
      spacedRepetition,
    });

    // 2. Question stats recalibration
    await Question.findByIdAndUpdate(question._id, {
      $inc: {
        'stats.totalAttempts': 1,
        'stats.correctAttempts': isCorrect ? 1 : 0,
      },
    });

    // 3. Per-category level progress (with 45% solved cutoff)
    const existingProg =
      (await UserLevelProgress.findOne({
        userId: req.user.sub,
        categoryId: question.categoryId,
      })) ||
      new UserLevelProgress({
        userId: req.user.sub,
        categoryId: question.categoryId,
      });

    const [levelDoc, totalQuestions, solvedIds, bossCount] = await Promise.all([
      Level.findOne({ key: existingProg.currentLevelKey }).lean(),
      Question.countDocuments({
        categoryId: question.categoryId,
        levelKey: existingProg.currentLevelKey,
        status: 'approved',
      }),
      Attempt.distinct('questionId', {
        userId: req.user.sub,
        categoryId: question.categoryId,
        levelKey: existingProg.currentLevelKey,
        isCorrect: true,
      }),
      Question.countDocuments({
        categoryId: question.categoryId,
        levelKey: existingProg.currentLevelKey,
        isBoss: true,
        status: 'approved',
      }),
    ]);

    const updatedProg = evaluateProgressUpdate(
      existingProg,
      isCorrect,
      Boolean(question.isBoss),
      {
        ...levelDoc?.levelUpConfig,
        totalQuestions,
        solvedCount: solvedIds.length,
        hasBossInLevel: bossCount > 0,
      }
    );

    existingProg.currentLevelKey = updatedProg.currentLevelKey;
    existingProg.highestUnlockedLevelKey = updatedProg.highestUnlockedLevelKey;
    existingProg.inPracticeMode = updatedProg.inPracticeMode;
    existingProg.recentWindow = updatedProg.recentWindow;
    existingProg.totalAttempts += 1;
    existingProg.totalCorrect += isCorrect ? 1 : 0;
    existingProg.categoryXp += xpEarned;
    await existingProg.save();

    // 4. User XP & daily streak (atomic update)
    const user = await User.findById(req.user.sub).select('gamification').lean();
    let xpInfo = null;
    if (user) {
      const streak = updateStreakState(user.gamification || {});
      const updatedUser = await User.findByIdAndUpdate(
        req.user.sub,
        {
          $inc: { 'gamification.totalXp': xpEarned },
          $set: {
            'gamification.currentStreak': streak.currentStreak,
            'gamification.longestStreak': streak.longestStreak,
            'gamification.lastActiveDate': streak.lastActiveDate,
          },
        },
        { new: true }
      )
        .select('gamification')
        .lean();
      xpInfo = getXpLevelInfo(updatedUser?.gamification?.totalXp ?? 0);
    }

    const categoryDoc = await Category.findById(question.categoryId).lean();

    res.json({
      isCorrect,
      xpEarned,
      xpInfo,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      followUpWhy: isCorrect ? question.followUpWhy || null : null,
      reaction,
      levelProgress: {
        categorySlug: categoryDoc?.slug,
        categoryName: categoryDoc?.name,
        ...updatedProg,
      },
      leveledUpTo: updatedProg.leveledUpTo,
    });
  } catch (err) {
    next(err);
  }
});
