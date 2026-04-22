"use client";

import { useState, useEffect, useCallback } from "react";
import { generatePuzzle } from "@/lib/puzzle";
import { getTodayString, getPuzzleNumber } from "@/lib/seed";
import { loadDictionary } from "@/lib/dictionary";
import { useGame } from "@/hooks/useGame";
import Header from "@/components/Header";
import Keyboard from "@/components/Keyboard";
import WordInput from "@/components/WordInput";
import WordList from "@/components/WordList";
import ScoreBar from "@/components/ScoreBar";
import Results from "@/components/Results";

export default function GamePage() {
  const [ready, setReady] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [seed, setSeed] = useState<string>(getTodayString());

  const puzzle = generatePuzzle(seed);
  const puzzleNumber = getPuzzleNumber(seed);

  const game = useGame(puzzle);

  useEffect(() => {
    loadDictionary().then(() => setReady(true));
  }, []);

  // Show results automatically when game ends
  useEffect(() => {
    if (game.state.gameOver) {
      setShowResults(true);
    }
  }, [game.state.gameOver]);

  const handleNewGame = useCallback(() => {
    // Generate a random seed for testing
    const randomSeed = `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setSeed(randomSeed);
    setShowResults(false);
  }, []);

  if (!ready) {
    return (
      <div className="flex-1 flex items-center justify-center" role="status" aria-live="polite">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-neutral-300 dark:border-neutral-600 border-t-neutral-800 dark:border-t-neutral-200 rounded-full animate-spin mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Loading dictionary…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header puzzleNumber={puzzleNumber} puzzle={puzzle} onNewGame={handleNewGame} />

      <main className="flex-1 flex flex-col items-center px-3 sm:px-4 py-4 gap-4 overflow-y-auto" role="main">
        {/* Score bar */}
        <ScoreBar
          score={game.score}
          puzzle={puzzle}
          gameOver={game.state.gameOver}
          onEndGame={game.endGame}
        />

        {/* ── Ad slot ───────────────────────────────────────────────────────────
            Replace the inner div with your ad network code (e.g. Google AdSense).
            The outer wrapper preserves layout space so no reflow when the ad loads.
        ──────────────────────────────────────────────────────────────────────── */}
        <div className="w-full max-w-sm mx-auto h-[50px] flex items-center justify-center" aria-label="Advertisement" aria-hidden="true">
          {/* Ad unit placeholder – remove aria-hidden and insert ad tag in production */}
        </div>

        {/* Word list */}
        <WordList
          words={game.state.words}
          wordScores={game.wordScores}
          wordBreakdowns={game.wordBreakdowns}
          onClear={game.clearWord}
          wordLimit={puzzle.wordLimit}
          puzzle={puzzle}
          disabled={game.state.gameOver}
        />

        {/* Input area */}
        {!game.state.gameOver && (
          <WordInput
            currentInput={game.state.currentInput}
            onSubmit={game.submitWord}
            onClear={game.clearInput}
            canSubmit={game.canSubmit}
            inputError={game.inputError}
            disabled={game.state.gameOver}
          />
        )}

        {game.state.gameOver && !showResults && (
          <button
            onClick={() => setShowResults(true)}
            className="px-6 py-2.5 rounded-lg font-semibold bg-emerald-500 text-white hover:bg-emerald-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-900"
          >
            View Results
          </button>
        )}
      </main>

      {/* Keyboard */}
      {!game.state.gameOver && (
        <div className="sticky bottom-0 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-700 px-1.5 sm:px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <Keyboard
            remainingLetters={game.state.remainingLetters}
            puzzle={puzzle}
            onKey={game.typeLetter}
            onBackspace={game.backspace}
            onEnter={() => game.submitWord()}
            disabled={game.state.gameOver}
          />
        </div>
      )}

      {/* Results modal */}
      {showResults && (
        <Results
          score={game.score}
          puzzle={puzzle}
          words={game.state.words}
          wordScores={game.wordScores}
          dateStr={seed}
          onClose={() => setShowResults(false)}
        />
      )}
    </>
  );
}
