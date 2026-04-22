"use client";

import { Puzzle } from "@/lib/puzzle";

interface AnswerModalProps {
  puzzle: Puzzle;
  onClose: () => void;
}

export default function AnswerModal({ puzzle, onClose }: AnswerModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="answer-title">
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-fade-in max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 id="answer-title" className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
              Puzzle Answer
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {puzzle.isFeast ? "Feast puzzle" : "Daily puzzle"} built from {puzzle.seedWords.length} seed words
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
            aria-label="Close answer modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 text-sm text-neutral-700 dark:text-neutral-300">
          <div>
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-2">Seed words</h3>
            <div className="flex flex-wrap gap-1.5">
              {puzzle.seedWords.map((word) => (
                <span
                  key={word}
                  className="inline-flex items-center px-2.5 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-sm font-medium uppercase text-neutral-700 dark:text-neutral-300"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-2">Bonus structure</h3>
            <p>
              Bonus letters: <strong className="uppercase">{puzzle.bonusLetters.join(", ")}</strong>
            </p>
            <p>
              Pair bonus: <strong className="uppercase">{puzzle.pairBonus.join(" + ")}</strong>
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-2">Letter pool</h3>
            <div className="grid grid-cols-6 gap-1.5">
              {Object.entries(puzzle.letterPool)
                .filter(([, count]) => count > 0)
                .map(([letter, count]) => (
                  <div
                    key={letter}
                    className="rounded-lg px-2 py-1.5 text-center bg-neutral-100 dark:bg-neutral-800"
                  >
                    <div className="text-xs uppercase text-neutral-500 dark:text-neutral-400">{letter}</div>
                    <div className="font-semibold text-neutral-900 dark:text-neutral-100">{count}</div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 py-2.5 rounded-lg font-semibold bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}