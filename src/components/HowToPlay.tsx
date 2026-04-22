"use client";

import {
  WORD_LIMIT,
  FEAST_WORD_LIMIT,
  MIN_WORD_LENGTH,
  BASE_POINTS_PER_LETTER,
  LENGTH_BONUS_THRESHOLD,
  BONUS_LETTER_VALUE,
  PAIR_BONUS_VALUE,
  SEED_WORD_BONUS_VALUE,
  FEAST_INTERVAL,
  REMAINING_PENALTY,
} from "@/lib/settings";

interface HowToPlayProps {
  onClose: () => void;
}

export default function HowToPlay({ onClose }: HowToPlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="how-to-play-title">
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-fade-in max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 id="how-to-play-title" className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
            How to Play
          </h2>
          <button
            onClick={onClose}
            aria-label="Close how to play"
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 text-sm text-neutral-700 dark:text-neutral-300">
          <div>
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">The Goal</h3>
            <p>
              You have a limited pool of letters. Use them all by forming valid English words.
              Each letter can only be used a certain number of times — when it&apos;s gone, it&apos;s gone!
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">Rules</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Form up to <strong>{WORD_LIMIT} words</strong> in daily puzzles</li>
              <li>Every {FEAST_INTERVAL}th puzzle is a <strong>Feast</strong> with up to <strong>{FEAST_WORD_LIMIT} words</strong></li>
              <li>Words must be at least <strong>{MIN_WORD_LENGTH} letters</strong> long</li>
              <li>All words must be valid English</li>
              <li>You can <strong>remove words</strong> to get letters back</li>
              <li>End the game whenever you&apos;re ready</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">Scoring</h3>
            <ul className="space-y-1.5">
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-neutral-400">•</span>
                <span><strong>{BASE_POINTS_PER_LETTER} point{BASE_POINTS_PER_LETTER !== 1 ? "s" : ""}</strong> per letter used</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-neutral-400">•</span>
                <span><strong>Length bonus:</strong> words with {LENGTH_BONUS_THRESHOLD + 1}+ letters get extra points ({LENGTH_BONUS_THRESHOLD + 1} letters = +1, {LENGTH_BONUS_THRESHOLD + 2} = +2, {LENGTH_BONUS_THRESHOLD + 3} = +3, etc.)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="inline-block shrink-0 w-3 h-3 rounded-sm bg-amber-300 dark:bg-amber-600 mt-0.5" />
                <span><strong>Bonus letters:</strong> +{BONUS_LETTER_VALUE} extra per use of a highlighted letter</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="inline-block shrink-0 w-3 h-3 rounded-sm bg-violet-300 dark:bg-violet-600 mt-0.5" />
                <span><strong>Pair bonus:</strong> +{PAIR_BONUS_VALUE} if both paired letters appear in the same word</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-emerald-400">•</span>
                <span><strong>Seed word bonus:</strong> +{SEED_WORD_BONUS_VALUE} for discovering one of the hidden construction words exactly</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-red-400">•</span>
                <span><strong>−{REMAINING_PENALTY} penalty</strong> for each letter left unused</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">Strategy</h3>
            <p>
              Longer words earn more points, but clearing the whole pool matters even more.
              Try to reverse-engineer the hidden seed words while still using every letter efficiently.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 py-2.5 rounded-lg font-semibold bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
        >
          Got it!
        </button>
      </div>
    </div>
  );
}
