"use client";

import { ScoreBreakdown } from "@/lib/scoring";
import { Puzzle } from "@/lib/puzzle";

interface ScoreBarProps {
  score: ScoreBreakdown;
  puzzle: Puzzle;
  gameOver: boolean;
  onEndGame: () => void;
}

export default function ScoreBar({ score, puzzle, gameOver, onEndGame }: ScoreBarProps) {
  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-sm">
        <div className="flex flex-col items-center">
          <span className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            {score.totalScore}
          </span>
          <span className="text-[10px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400 font-medium">
            Score
          </span>
        </div>

        <div className="flex gap-4">
          <div className="flex flex-col items-center">
            <span className="text-lg font-semibold text-neutral-700 dark:text-neutral-300">
              {score.lettersUsed}
            </span>
            <span className="text-[10px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Used
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className={`text-lg font-semibold ${score.lettersRemaining > 0 ? "text-red-500" : "text-emerald-500"}`}>
              {score.lettersRemaining}
            </span>
            <span className="text-[10px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Left
              {score.lettersRemaining > 0 && (
                <span className="text-red-400"> (−{score.remainingPenalty})</span>
              )}
            </span>
          </div>
        </div>

        {!gameOver && (
          <button
            onClick={onEndGame}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:bg-neutral-700 dark:hover:bg-neutral-300 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
            aria-label="Finish game and see results"
          >
            Finish
          </button>
        )}
      </div>

      {/* Bonus indicators */}
      <div className="flex gap-2 mt-2 px-1 flex-wrap">
        <div className="flex items-center gap-1 text-xs">
          <span className="inline-block w-3 h-3 rounded-sm bg-amber-300 dark:bg-amber-700" />
          <span className="text-neutral-500 dark:text-neutral-400">
            Bonus: <span className="font-medium text-amber-700 dark:text-amber-300 uppercase">{puzzle.bonusLetters.join(", ")}</span>{" "}
            <span className="text-neutral-400 dark:text-neutral-500">(+1 each)</span>
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <span className="inline-block w-3 h-3 rounded-sm bg-violet-300 dark:bg-violet-700" />
          <span className="text-neutral-500 dark:text-neutral-400">
            Pair: <span className="font-medium text-violet-700 dark:text-violet-300 uppercase">{puzzle.pairBonus.join(" + ")}</span>{" "}
            <span className="text-neutral-400 dark:text-neutral-500">(+3 if same word)</span>
          </span>
        </div>
      </div>
    </div>
  );
}
