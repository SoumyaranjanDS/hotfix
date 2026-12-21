import { describe, expect, it } from 'vitest';
import { evaluateAnswer, normalizeCodeAnswer, pickReaction } from '../services/feedService.js';

describe('feedService', () => {
  it('evaluates mcq and what-prints answers', () => {
    expect(evaluateAnswer({ postType: 'mcq', correctAnswer: 'a' }, 'a')).toBe(true);
    expect(evaluateAnswer({ postType: 'what-prints', correctAnswer: 'b' }, 'a')).toBe(false);
  });

  it('normalizes whitespace for type-the-fix answers', () => {
    expect(normalizeCodeAnswer('  ===  ')).toBe('===');
    expect(evaluateAnswer({ postType: 'type-the-fix', correctAnswer: '===' }, ' === ')).toBe(true);
  });

  it('picks a reaction matching correctness', () => {
    const q = {
      reactions: [{ persona: 'grumpy_lead', onCorrect: 'Nice.', onWrong: 'Broken.' }],
    };
    expect(pickReaction(q, true)).toEqual({ persona: 'grumpy_lead', text: 'Nice.' });
    expect(pickReaction(q, false)).toEqual({ persona: 'grumpy_lead', text: 'Broken.' });
  });
});
