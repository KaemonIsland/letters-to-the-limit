"use client";

import { Puzzle } from "@/lib/puzzle";

interface KeyboardProps {
  remainingLetters: Record<string, number>;
  puzzle: Puzzle;
  onKey: (letter: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
  disabled?: boolean;
}

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

export default function Keyboard({
  remainingLetters,
  puzzle,
  onKey,
  onBackspace,
  onEnter,
  disabled,
}: KeyboardProps) {
  const isBonus = (letter: string) => puzzle.bonusLetters.includes(letter);
  const isPair = (letter: string) =>
    puzzle.pairBonus[0] === letter || puzzle.pairBonus[1] === letter;

  return (
    <div
      className="flex flex-col items-center gap-[6px] w-full max-w-xl mx-auto"
      role="group"
      aria-label="Letter keyboard"
    >
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex gap-[5px] w-full justify-center">
          {ri === 2 && (
            <button
              onClick={onEnter}
              disabled={disabled}
              className="flex items-center justify-center px-3 sm:px-4 h-[58px] sm:h-[62px] rounded-lg text-xs sm:text-sm font-bold bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-300 dark:hover:bg-neutral-600 active:scale-95 transition-all disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
              aria-label="Submit word"
            >
              ENTER
            </button>
          )}
          {row.map((letter) => {
            const count = remainingLetters[letter] ?? 0;
            const poolCount = puzzle.letterPool[letter] ?? 0;
            const exhausted = count <= 0;
            const unavailable = poolCount === 0;

            let bgClass =
              "bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100 hover:bg-neutral-200 dark:hover:bg-neutral-600 active:scale-95";
            if (unavailable) {
              bgClass =
                "bg-neutral-50 dark:bg-neutral-800/60 text-neutral-300 dark:text-neutral-600 cursor-not-allowed";
            } else if (exhausted) {
              bgClass =
                "bg-neutral-200/80 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-not-allowed";
            } else if (isBonus(letter)) {
              bgClass =
                "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-800/50 active:scale-95 ring-1 ring-amber-300 dark:ring-amber-700";
            } else if (isPair(letter)) {
              bgClass =
                "bg-violet-100 dark:bg-violet-900/40 text-violet-800 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-800/50 active:scale-95 ring-1 ring-violet-300 dark:ring-violet-700";
            }

            const statusLabel = unavailable
              ? "not available"
              : exhausted
                ? "used up"
                : `${count} remaining`;
            const bonusLabel = isBonus(letter) ? ", bonus letter" : isPair(letter) ? ", pair bonus letter" : "";

            return (
              <button
                key={letter}
                onClick={() => onKey(letter)}
                disabled={disabled || exhausted || unavailable}
                aria-label={`${letter.toUpperCase()}, ${statusLabel}${bonusLabel}`}
                className={`relative flex flex-col items-center justify-center flex-1 min-w-0 max-w-[42px] h-[58px] sm:h-[62px] rounded-lg font-semibold transition-all select-none touch-manipulation ${bgClass} focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400`}
              >
                <span className="uppercase text-lg sm:text-xl leading-none" aria-hidden="true">{letter}</span>
                {!unavailable && (
                  <span
                    className={`text-[11px] sm:text-xs font-semibold leading-none mt-1 ${
                      exhausted
                        ? "text-neutral-400 dark:text-neutral-500"
                        : "text-neutral-500 dark:text-neutral-400"
                    }`}
                    aria-hidden="true"
                  >
                    {count}
                  </span>
                )}
                {unavailable && (
                  <span className="text-[11px] leading-none mt-1 text-neutral-300 dark:text-neutral-600" aria-hidden="true">
                    —
                  </span>
                )}
              </button>
            );
          })}
          {ri === 2 && (
            <button
              onClick={onBackspace}
              disabled={disabled}
              className="flex items-center justify-center px-3 sm:px-4 h-[58px] sm:h-[62px] rounded-lg bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-300 dark:hover:bg-neutral-600 active:scale-95 transition-all disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
              aria-label="Delete last letter"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
                <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                <line x1="18" y1="9" x2="12" y2="15" />
                <line x1="12" y1="9" x2="18" y2="15" />
              </svg>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
