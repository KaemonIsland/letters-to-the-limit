import { Puzzle } from "./puzzle";
import {
  BASE_POINTS_PER_LETTER,
  LENGTH_BONUS_THRESHOLD,
  BONUS_LETTER_VALUE,
  PAIR_BONUS_VALUE,
  SEED_WORD_BONUS_VALUE,
  REMAINING_PENALTY,
} from "./settings";

export interface ScoreBreakdown {
  basePoints: number;
  lengthBonus: number;
  bonusLetterPoints: number;
  pairBonusPoints: number;
  seedWordPoints: number;
  remainingPenalty: number;
  totalScore: number;
  wordsCount: number;
  lettersUsed: number;
  lettersRemaining: number;
  seedWordsFound: number;
}

export interface WordScoreBreakdown {
  base: number;
  lengthBonus: number;
  bonusLetters: number;
  pairBonus: number;
  seedBonus: number;
  total: number;
}

export interface RankInfo {
  title: string;
  ratio: number;
}

export function calculateScore(
  words: string[],
  puzzle: Puzzle,
  remainingLetters: Record<string, number>
): ScoreBreakdown {
  const seedWordSet = new Set(puzzle.seedWords);
  const lettersRemaining = Object.values(remainingLetters).reduce((a, b) => a + b, 0);
  const lettersUsed = puzzle.totalLetters - lettersRemaining;
  const basePoints = lettersUsed * BASE_POINTS_PER_LETTER;

  const lengthBonus = words.reduce((sum, word) => {
    return sum + Math.max(0, word.length - LENGTH_BONUS_THRESHOLD);
  }, 0);

  const bonusLetterPoints = words.reduce((sum, word) => {
    let pts = 0;
    for (const char of word) {
      if (puzzle.bonusLetters.includes(char)) pts += BONUS_LETTER_VALUE;
    }
    return sum + pts;
  }, 0);

  const pairBonusPoints = words.reduce((sum, word) => {
    const [a, b] = puzzle.pairBonus;
    if (word.includes(a) && word.includes(b)) return sum + PAIR_BONUS_VALUE;
    return sum;
  }, 0);

  const seedWordsFound = words.filter((word) => seedWordSet.has(word)).length;
  const seedWordPoints = seedWordsFound * SEED_WORD_BONUS_VALUE;

  const remainingPenalty = lettersRemaining * REMAINING_PENALTY;

  const totalScore =
    basePoints + lengthBonus + bonusLetterPoints + pairBonusPoints + seedWordPoints - remainingPenalty;

  return {
    basePoints,
    lengthBonus,
    bonusLetterPoints,
    pairBonusPoints,
    seedWordPoints,
    remainingPenalty,
    totalScore,
    wordsCount: words.length,
    lettersUsed,
    lettersRemaining,
    seedWordsFound,
  };
}

export function getWordScore(word: string, puzzle: Puzzle): number {
  return getWordScoreBreakdown(word, puzzle).total;
}

export function getWordScoreBreakdown(word: string, puzzle: Puzzle): WordScoreBreakdown {
  const base = word.length * BASE_POINTS_PER_LETTER;
  const lengthBonus = Math.max(0, word.length - LENGTH_BONUS_THRESHOLD);

  let bonusLetters = 0;
  for (const char of word) {
    if (puzzle.bonusLetters.includes(char)) bonusLetters += BONUS_LETTER_VALUE;
  }

  const [a, b] = puzzle.pairBonus;
  const pairBonus = word.includes(a) && word.includes(b) ? PAIR_BONUS_VALUE : 0;
  const seedBonus = puzzle.seedWords.includes(word) ? SEED_WORD_BONUS_VALUE : 0;
  const total = base + lengthBonus + bonusLetters + pairBonus + seedBonus;

  return {
    base,
    lengthBonus,
    bonusLetters,
    pairBonus,
    seedBonus,
    total,
  };
}

export function getReferenceScore(puzzle: Puzzle): number {
  const remainingLetters = Object.fromEntries(
    Object.keys(puzzle.letterPool).map((letter) => [letter, 0])
  ) as Record<string, number>;

  return calculateScore(puzzle.seedWords, puzzle, remainingLetters).totalScore;
}

export function getRank(score: ScoreBreakdown, puzzle: Puzzle): RankInfo {
  if (score.lettersRemaining === 0) {
    return { title: "Perfect Clear", ratio: 1.25 };
  }

  const referenceScore = Math.max(1, getReferenceScore(puzzle));
  const ratio = score.totalScore / referenceScore;

  if (ratio >= 1.05) return { title: "Masterful", ratio };
  if (ratio >= 0.9) return { title: "Brilliant", ratio };
  if (ratio >= 0.75) return { title: "Sharp", ratio };
  if (ratio >= 0.55) return { title: "Solid", ratio };
  return { title: "Novice", ratio };
}
