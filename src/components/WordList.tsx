"use client";

import { useEffect, useRef, useState } from "react";
import { Puzzle } from "@/lib/puzzle";
import { WordScoreBreakdown } from "@/lib/scoring";

interface WordListProps {
  words: string[];
  wordScores: number[];
  wordBreakdowns: WordScoreBreakdown[];
  onClear: (index: number) => void;
  wordLimit: number;
  puzzle: Puzzle;
  disabled?: boolean;
}

export default function WordList({ words, wordScores, wordBreakdowns, onClear, wordLimit, puzzle, disabled }: WordListProps) {
  const [celebrateIndex, setCelebrateIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const previousLength = useRef(0);

  useEffect(() => {
    if (words.length > previousLength.current) {
      const newIndex = words.length - 1;
      const newWord = words[newIndex];
      if (newWord && puzzle.seedWords.includes(newWord)) {
        const startTimeout = window.setTimeout(() => setCelebrateIndex(newIndex), 0);
        const endTimeout = window.setTimeout(() => setCelebrateIndex(null), 1200);
        previousLength.current = words.length;
        return () => {
          window.clearTimeout(startTimeout);
          window.clearTimeout(endTimeout);
        };
      }
    }

    previousLength.current = words.length;
  }, [puzzle.seedWords, words]);

  return (
    <div className="w-full max-w-sm mx-auto" role="region" aria-label="Submitted words">
      <div className="flex items-center justify-between mb-2 px-1">
        <h2 className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">
          Words
        </h2>
        <span className="text-sm text-neutral-500 dark:text-neutral-400" aria-live="polite">
          {words.length}/{wordLimit}
        </span>
      </div>

      {words.length === 0 ? (
        <p className="text-sm text-neutral-400 dark:text-neutral-500 text-center py-3">
          No words yet — start typing!
        </p>
      ) : (
        <ul className="space-y-1.5" aria-label="Words list">
          {words.map((word, i) => {
            const isCelebrating = celebrateIndex === i;
            const breakdown = wordBreakdowns[i];
            const isExpanded = expandedIndex === i;

            return (
              <li
                key={`${word}-${i}`}
                className={`relative px-3 py-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 animate-slide-in ${isCelebrating ? "animate-seed-burst ring-2 ring-emerald-400/60" : ""}`}
              >
                {isCelebrating && (
                  <span className="pointer-events-none absolute -top-1 -right-1">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-bold animate-pop">
                      +5
                    </span>
                  </span>
                )}

                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedIndex(isExpanded ? null : i)}
                    className="min-w-0 flex-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 rounded"
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? "Collapse" : "Expand"} score breakdown for ${word}`}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold uppercase tracking-wide text-neutral-800 dark:text-neutral-100 truncate flex items-center gap-0.5">
                        {word.split("").map((char, charIndex) => {
                          const isBonus = puzzle.bonusLetters.includes(char);
                          const isPairLetter = puzzle.pairBonus.includes(char);
                          let underlineClass = "border-transparent";

                          if (isBonus && isPairLetter) {
                            underlineClass = "border-fuchsia-400";
                          } else if (isBonus) {
                            underlineClass = "border-amber-400";
                          } else if (isPairLetter) {
                            underlineClass = "border-violet-400";
                          }

                          return (
                            <span key={`${char}-${charIndex}`} className={`border-b-2 ${underlineClass}`}>
                              {char}
                            </span>
                          );
                        })}
                      </span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-900/30 px-1.5 py-0.5 rounded">
                        +{wordScores[i]}
                      </span>
                      <span className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase tracking-wide">
                        {isExpanded ? "Hide" : "Details"}
                      </span>
                    </div>

                    {isExpanded && breakdown && (
                      <div className="mt-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white/70 dark:bg-neutral-900/50 px-2.5 py-2 animate-fade-in">
                        <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-semibold">
                          <span className="text-neutral-100 dark:text-neutral-100 bg-neutral-700 dark:bg-neutral-200 dark:text-neutral-900 px-1.5 py-0.5 rounded">+{breakdown.base} letter value</span>
                          {breakdown.lengthBonus > 0 && <span className="text-sky-600 dark:text-sky-400">+{breakdown.lengthBonus} length bonus</span>}
                          {breakdown.bonusLetters > 0 && <span className="text-amber-600 dark:text-amber-400">+{breakdown.bonusLetters} letter bonus</span>}
                          {breakdown.pairBonus > 0 && <span className="text-violet-600 dark:text-violet-400">+{breakdown.pairBonus} pair bonus</span>}
                          {breakdown.seedBonus > 0 && <span className="text-emerald-700 dark:text-emerald-300">+{breakdown.seedBonus} seed</span>}
                        </div>

                      </div>
                    )}
                  </button>

                  {!disabled && (
                    <button
                      onClick={() => onClear(i)}
                      className="text-neutral-400 hover:text-red-500 dark:text-neutral-500 dark:hover:text-red-400 transition-colors p-1.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
                      aria-label={`Remove word ${word}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
