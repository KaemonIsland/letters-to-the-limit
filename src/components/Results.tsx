"use client";

import { useState } from "react";
import { Puzzle } from "@/lib/puzzle";
import { ScoreBreakdown, getRank } from "@/lib/scoring";
import { getPuzzleNumber } from "@/lib/seed";
import { SEED_WORD_BONUS_VALUE } from "@/lib/settings";

interface ResultsProps {
  score: ScoreBreakdown;
  puzzle: Puzzle;
  words: string[];
  wordScores: number[];
  dateStr: string;
  onClose: () => void;
}

export default function Results({ score, puzzle, words, wordScores, dateStr, onClose }: ResultsProps) {
  const [copied, setCopied] = useState(false);
  const puzzleNumber = getPuzzleNumber(dateStr);
  const perfect = score.lettersRemaining === 0;
  const rank = getRank(score, puzzle);
  const matchedSeedWords = new Set(words.filter((word) => puzzle.seedWords.includes(word)));

  function handleShare() {
    const wordLines = words.map((word, index) => {
      const glyphs = word
        .split("")
        .map((letter) => {
          if (puzzle.bonusLetters.includes(letter)) return "🟨";
          if (puzzle.pairBonus.includes(letter)) return "🟪";
          return "🟩";
        })
        .join("");

      return `${glyphs} +${wordScores[index]}`;
    });

    const leftStr = score.lettersRemaining > 0
      ? `📦 ${score.lettersRemaining} left (-${score.remainingPenalty})`
      : "✨ Perfect clear";
    const seedStr = score.seedWordsFound > 0
      ? `🎯 ${score.seedWordsFound}/${puzzle.seedWords.length} seed words (+${score.seedWordPoints})`
      : `🎯 0/${puzzle.seedWords.length} seed words`;
    const modeStr = puzzle.isFeast ? "Feast" : "Daily";

    const text = [
      `SCARCITY #${puzzleNumber} · ${rank.title}`,
      ...wordLines,
      leftStr,
      seedStr,
      `Score ${score.totalScore} | ${words.length} word${words.length !== 1 ? "s" : ""} | ${modeStr}`,
      "play.scarcityword.com",
    ].join("\n");

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="results-title">
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-fade-in max-h-[85vh] overflow-y-auto">
        <div className="text-center mb-4">
          <h2 id="results-title" className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            {perfect ? "✨ Perfect Clear!" : "Game Over"}
          </h2>
          <p className="text-base font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {rank.title}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Scarcity #{puzzleNumber}{puzzle.isFeast ? " · Feast" : ""}
          </p>
        </div>

        {/* Score */}
        <div className="text-center mb-5">
          <span className="text-5xl font-bold text-neutral-900 dark:text-neutral-100">
            {score.totalScore}
          </span>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">points</p>
        </div>

        {/* Breakdown */}
        <div className="space-y-1.5 mb-5 text-sm">
          <div className="flex justify-between text-neutral-600 dark:text-neutral-300">
            <span>Letters used ({score.lettersUsed})</span>
            <span>+{score.basePoints}</span>
          </div>
          <div className="flex justify-between text-neutral-600 dark:text-neutral-300">
            <span>Word length bonus</span>
            <span>+{score.lengthBonus}</span>
          </div>
          <div className="flex justify-between text-amber-600 dark:text-amber-400">
            <span>Bonus letters</span>
            <span>+{score.bonusLetterPoints}</span>
          </div>
          <div className="flex justify-between text-violet-600 dark:text-violet-400">
            <span>Pair bonus</span>
            <span>+{score.pairBonusPoints}</span>
          </div>
          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
            <span>Seed words ({score.seedWordsFound})</span>
            <span>+{score.seedWordPoints}</span>
          </div>
          {score.lettersRemaining > 0 && (
            <div className="flex justify-between text-red-500">
              <span>Remaining letters ({score.lettersRemaining})</span>
              <span>−{score.remainingPenalty}</span>
            </div>
          )}
          <div className="border-t border-neutral-200 dark:border-neutral-700 pt-1.5 flex justify-between font-bold text-neutral-900 dark:text-neutral-100">
            <span>Total</span>
            <span>{score.totalScore}</span>
          </div>
        </div>

        {/* Words */}
        <div className="mb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400 mb-2">
            Your words ({words.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {words.map((word, i) => (
              <span
                key={i}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-sm font-medium uppercase ${matchedSeedWords.has(word)
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"}`}
              >
                {word}
                <span className="text-xs text-emerald-600 dark:text-emerald-400">+{wordScores[i]}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400 mb-2">
            Seed words ({puzzle.seedWords.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {puzzle.seedWords.map((word) => (
              <span
                key={word}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-sm font-medium uppercase ${matchedSeedWords.has(word)
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"}`}
              >
                {word}
                {matchedSeedWords.has(word) && <span className="text-xs">+{SEED_WORD_BONUS_VALUE}</span>}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={handleShare}
            className="w-full py-3 rounded-xl font-bold text-base bg-emerald-500 text-white hover:bg-emerald-600 active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-900"
          >
            {copied ? "✓ Copied!" : "Share Result"}
          </button>
          <button
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            onClick={onClose}
            className="w-full py-2.5 rounded-xl font-semibold bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-300 dark:hover:bg-neutral-600 active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
