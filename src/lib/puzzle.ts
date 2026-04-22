import { mulberry32, dateToSeed, getPuzzleNumber } from "./seed";
import {
  TARGET_LETTER_TOTAL,
  FEAST_TARGET_LETTER_TOTAL,
  SEED_TOTAL_TOLERANCE,
  FEAST_TOTAL_TOLERANCE,
  SEED_WORD_MIN_LENGTH,
  SEED_WORD_MAX_LENGTH,
  STANDARD_SEED_WORD_COUNT_MIN,
  STANDARD_SEED_WORD_COUNT_MAX,
  FEAST_SEED_WORD_COUNT_MIN,
  FEAST_SEED_WORD_COUNT_MAX,
  FEAST_INTERVAL,
  SEED_PICK_ATTEMPTS,
  TARGET_UNIQUE_RATIO,
  MIN_UNIQUE_RATIO,
  MIN_SHARED_LETTERS,
  MIN_VOWEL_RATIO,
  MAX_VOWEL_RATIO,
  MAX_SINGLE_LETTER_SHARE,
  MAX_DOUBLE_LETTER_WORDS,
  WORD_LIMIT,
  FEAST_WORD_LIMIT,
  BONUS_LETTER_COUNT,
} from "./settings";
import { SEED_WORDS } from "./seedWords";

export interface Puzzle {
  date: string;
  seedWords: string[];
  letterPool: Record<string, number>;
  bonusLetters: string[];
  pairBonus: [string, string];
  totalLetters: number;
  wordLimit: number;
  isFeast: boolean;
}

const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");

export function generatePuzzle(dateStr: string): Puzzle {
  const rng = mulberry32(dateToSeed(dateStr));

  const puzzleNumber = getPuzzleNumber(dateStr);
  const isFeast = puzzleNumber % FEAST_INTERVAL === 0;
  const seedCount = randomInt(
    rng,
    isFeast ? FEAST_SEED_WORD_COUNT_MIN : STANDARD_SEED_WORD_COUNT_MIN,
    isFeast ? FEAST_SEED_WORD_COUNT_MAX : STANDARD_SEED_WORD_COUNT_MAX
  );
  const targetTotal = isFeast ? FEAST_TARGET_LETTER_TOTAL : TARGET_LETTER_TOTAL;
  const tolerance = isFeast ? FEAST_TOTAL_TOLERANCE : SEED_TOTAL_TOLERANCE;
  const seedWords = buildSeedWords(rng, seedCount, targetTotal, tolerance);
  const letterPool = buildLetterPool(seedWords);
  const { bonusLetters, pairBonus } = buildBonuses(letterPool, seedWords, rng);
  const totalLetters = Object.values(letterPool).reduce((a, b) => a + b, 0);

  return {
    date: dateStr,
    seedWords,
    letterPool,
    bonusLetters,
    pairBonus,
    totalLetters,
    wordLimit: isFeast ? FEAST_WORD_LIMIT : WORD_LIMIT,
    isFeast,
  };
}

function buildSeedWords(
  rng: () => number,
  count: number,
  targetTotal: number,
  tolerance: number
): string[] {
  const candidates = SEED_WORDS.filter(
    (word) =>
      word.length >= SEED_WORD_MIN_LENGTH &&
      word.length <= SEED_WORD_MAX_LENGTH &&
      isSeedWordPlayable(word)
  );

  let bestWords: string[] = [];
  let bestScore = Number.NEGATIVE_INFINITY;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let attempt = 0; attempt < SEED_PICK_ATTEMPTS; attempt++) {
    const available = shuffle(candidates, rng);
    const selected: string[] = [];
    let total = 0;

    for (let index = 0; index < count; index++) {
      const remainingSlots = count - index - 1;
      const minRemaining = remainingSlots * SEED_WORD_MIN_LENGTH;
      const maxRemaining = remainingSlots * SEED_WORD_MAX_LENGTH;

      const options = available.filter((word) => {
        if (selected.includes(word)) return false;
        const nextTotal = total + word.length;
        return (
          nextTotal + minRemaining <= targetTotal + tolerance &&
          nextTotal + maxRemaining >= targetTotal - tolerance
        );
      });

      if (options.length === 0) {
        break;
      }

      const idealLength = (targetTotal - total) / Math.max(1, remainingSlots + 1);
      const ranked = options
        .map((word) => ({
          word,
          // Higher jitter (1.5 vs 0.5) lets shorter/longer words compete with
          // ideal-length words, producing more varied length distributions.
          weight: Math.abs(word.length - idealLength) + rng() * 1.5,
        }))
        .sort((a, b) => a.weight - b.weight)
        .slice(0, Math.min(10, options.length));

      const pick = ranked[Math.floor(rng() * ranked.length)]?.word;
      if (!pick) {
        break;
      }

      selected.push(pick);
      total += pick.length;
    }

    const distance = Math.abs(total - targetTotal);
    if (selected.length !== count || distance > tolerance) {
      continue;
    }

    const profile = computeSeedProfile(selected);
    const score = scoreSeedProfile(profile, targetTotal, distance);

    if (
      score > bestScore ||
      (score === bestScore && distance < bestDistance)
    ) {
      bestWords = selected;
      bestScore = score;
      bestDistance = distance;
    }
  }

  if (bestWords.length === count) {
    return bestWords;
  }

  if (candidates.length < count) {
    return shuffle(SEED_WORDS, rng).slice(0, count);
  }

  if (bestWords.length < count) {
    return shuffle(candidates, rng).slice(0, count);
  }

  return bestWords;
}

function buildLetterPool(words: string[]): Record<string, number> {
  const letterPool = Object.fromEntries(ALPHABET.map((letter) => [letter, 0])) as Record<string, number>;

  for (const word of words) {
    for (const char of word) {
      if (char in letterPool) {
        letterPool[char] += 1;
      }
    }
  }

  return letterPool;
}

function buildBonuses(
  letterPool: Record<string, number>,
  seedWords: string[],
  rng: () => number
): { bonusLetters: string[]; pairBonus: [string, string] } {
  const coverage = new Map<string, number>();

  for (const word of seedWords) {
    for (const letter of new Set(word.split(""))) {
      coverage.set(letter, (coverage.get(letter) ?? 0) + 1);
    }
  }

  const ranked = ALPHABET.filter((letter) => letterPool[letter] > 0).sort((a, b) => {
    const coverageDiff = (coverage.get(b) ?? 0) - (coverage.get(a) ?? 0);
    if (coverageDiff !== 0) return coverageDiff;
    const poolDiff = letterPool[b] - letterPool[a];
    if (poolDiff !== 0) return poolDiff;
    return a.localeCompare(b);
  });

  const shuffledShared = shuffle(ranked.filter((letter) => (coverage.get(letter) ?? 0) >= 2), rng);
  const shuffledAll = shuffle(ranked, rng);
  const bonusLetters = shuffledShared.slice(0, BONUS_LETTER_COUNT);

  for (const letter of shuffledAll) {
    if (bonusLetters.length >= BONUS_LETTER_COUNT) break;
    if (!bonusLetters.includes(letter)) {
      bonusLetters.push(letter);
    }
  }

  const seededPairs = shuffle(getSeededPairs(seedWords), rng);
  const noBonusSeededPair = seededPairs.find(
    ([first, second]) => !bonusLetters.includes(first) && !bonusLetters.includes(second)
  );
  const anySeededPair = seededPairs.find(([first, second]) => first !== second);

  const pairBonus: [string, string] =
    noBonusSeededPair ||
    anySeededPair ||
    [bonusLetters[0] || shuffledAll[0], bonusLetters[1] || shuffledAll[1] || bonusLetters[0] || shuffledAll[0]];

  return {
    bonusLetters,
    pairBonus,
  };
}

function getSeededPairs(seedWords: string[]): [string, string][] {
  const pairs: [string, string][] = [];

  for (const word of seedWords) {
    const letters = [...new Set(word.split(""))];

    for (let first = 0; first < letters.length; first++) {
      for (let second = first + 1; second < letters.length; second++) {
        pairs.push([letters[first], letters[second]]);
      }
    }
  }

  return pairs;
}

function computeSeedProfile(words: string[]): {
  totalLetters: number;
  uniqueLetters: number;
  sharedLetters: number;
  vowelRatio: number;
  maxLetterShare: number;
  doubleLetterWords: number;
  lengthRange: number;
} {
  const letterCount = new Map<string, number>();
  const coverage = new Map<string, number>();
  let totalLetters = 0;
  let vowels = 0;
  let doubleLetterWords = 0;

  for (const word of words) {
    let hasDouble = false;
    const perWord = new Set<string>();
    let previous = "";

    for (const char of word) {
      totalLetters += 1;
      if (isVowel(char)) vowels += 1;
      letterCount.set(char, (letterCount.get(char) ?? 0) + 1);
      perWord.add(char);

      if (char === previous) {
        hasDouble = true;
      }
      previous = char;
    }

    if (hasDouble) {
      doubleLetterWords += 1;
    }

    for (const letter of perWord) {
      coverage.set(letter, (coverage.get(letter) ?? 0) + 1);
    }
  }

  const sharedLetters = Array.from(coverage.values()).filter((value) => value >= 2).length;
  const uniqueLetters = letterCount.size;
  const maxLetterCount = Math.max(...Array.from(letterCount.values()), 1);
  const wordLengths = words.map((w) => w.length);
  const lengthRange = Math.max(...wordLengths) - Math.min(...wordLengths);

  return {
    totalLetters,
    uniqueLetters,
    sharedLetters,
    vowelRatio: totalLetters > 0 ? vowels / totalLetters : 0,
    maxLetterShare: totalLetters > 0 ? maxLetterCount / totalLetters : 1,
    doubleLetterWords,
    lengthRange,
  };
}

function scoreSeedProfile(
  profile: {
    totalLetters: number;
    uniqueLetters: number;
    sharedLetters: number;
    vowelRatio: number;
    maxLetterShare: number;
    doubleLetterWords: number;
    lengthRange: number;
  },
  targetTotal: number,
  distance: number
): number {
  const uniqueRatio = profile.totalLetters > 0 ? profile.uniqueLetters / profile.totalLetters : 0;

  if (
    uniqueRatio < MIN_UNIQUE_RATIO ||
    profile.sharedLetters < MIN_SHARED_LETTERS ||
    profile.vowelRatio < MIN_VOWEL_RATIO ||
    profile.vowelRatio > MAX_VOWEL_RATIO ||
    profile.maxLetterShare > MAX_SINGLE_LETTER_SHARE
  ) {
    return Number.NEGATIVE_INFINITY;
  }

  // Weighted score where higher is better.
  const uniqueScore = 60 - Math.abs(uniqueRatio - TARGET_UNIQUE_RATIO) * 120;
  const vowelMidpoint = (MIN_VOWEL_RATIO + MAX_VOWEL_RATIO) / 2;
  const vowelScore = 24 - Math.abs(profile.vowelRatio - vowelMidpoint) * 120;
  const sharedScore = profile.sharedLetters * 2;
  const distanceScore = Math.max(0, 20 - distance * 6);
  const repeatPenalty = Math.max(0, profile.doubleLetterWords - MAX_DOUBLE_LETTER_WORDS) * 6;
  const concentrationPenalty = Math.max(0, profile.maxLetterShare - (MAX_SINGLE_LETTER_SHARE - 0.04)) * 100;
  const targetDriftPenalty = Math.abs(profile.totalLetters - targetTotal) * 2;
  // Reward length variety — puzzles with a mix of short and long seed words
  // are more interesting and produce more varied letter pools.
  const lengthDiversityBonus = profile.lengthRange >= 3 ? 18 : profile.lengthRange >= 2 ? 8 : 0;
  const lengthMonotonePenalty = profile.lengthRange === 0 ? 20 : 0;

  return uniqueScore + vowelScore + sharedScore + distanceScore + lengthDiversityBonus - repeatPenalty - concentrationPenalty - targetDriftPenalty - lengthMonotonePenalty;
}

function isSeedWordPlayable(word: string): boolean {
  const chars = word.split("");
  const unique = new Set(chars).size;
  const uniqueRatio = unique / word.length;
  const vowelCount = chars.filter((char) => isVowel(char)).length;
  const hasConsecutiveTriples = /(.)\1\1/.test(word);

  if (hasConsecutiveTriples) return false;
  if (vowelCount < 1) return false;
  if (uniqueRatio < 0.5) return false;

  return true;
}

function isVowel(char: string): boolean {
  return char === "a" || char === "e" || char === "i" || char === "o" || char === "u";
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(rng() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function randomInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}
