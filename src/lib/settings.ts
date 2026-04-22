// ============================================
// SCARCITY — Game Settings
// Tweak these values to tune gameplay.
// ============================================

// ----- Word Rules -----
export const WORD_LIMIT = 10;
export const FEAST_WORD_LIMIT = 20;
export const MIN_WORD_LENGTH = 3;

// ----- Seeded Puzzle Construction -----
export const TARGET_LETTER_TOTAL = 30;
export const FEAST_TARGET_LETTER_TOTAL = 60;
export const SEED_TOTAL_TOLERANCE = 3;
export const FEAST_TOTAL_TOLERANCE = 6;
export const SEED_WORD_MIN_LENGTH = 4;
export const SEED_WORD_MAX_LENGTH = 8;
export const STANDARD_SEED_WORD_COUNT_MIN = 5;
export const STANDARD_SEED_WORD_COUNT_MAX = 6;
export const FEAST_SEED_WORD_COUNT_MIN = 10;
export const FEAST_SEED_WORD_COUNT_MAX = 12;
export const FEAST_INTERVAL = 7;
export const SEED_PICK_ATTEMPTS = 900;

// Puzzle-quality tuning (applied to seed-word combinations)
export const TARGET_UNIQUE_RATIO = 0.45; // unique letters as a share of total letters
export const MIN_UNIQUE_RATIO = 0.34; // reject sets below this unless no better set is found
export const MIN_SHARED_LETTERS = 4; // count of letters that appear in 2+ seed words
export const MIN_VOWEL_RATIO = 0.28;
export const MAX_VOWEL_RATIO = 0.55;
export const MAX_SINGLE_LETTER_SHARE = 0.22; // max share for any one letter in the pool
export const MAX_DOUBLE_LETTER_WORDS = 2; // avoid too many repeated-letter words (e.g. "letter", "bottle")

// ----- Letter Pool Bonuses -----
export const BONUS_LETTER_COUNT = 2;

// ----- Scoring -----
export const BASE_POINTS_PER_LETTER = 1;
export const LENGTH_BONUS_THRESHOLD = 3; // words longer than this get (length - threshold) bonus
export const BONUS_LETTER_VALUE = 1; // extra points per use of a bonus letter
export const PAIR_BONUS_VALUE = 3; // points when both pair letters appear in the same word
export const SEED_WORD_BONUS_VALUE = 5; // extra points for finding an original construction word
export const REMAINING_PENALTY = 2; // penalty per letter left unused
