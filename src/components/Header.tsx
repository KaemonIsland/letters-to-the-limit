"use client";

import { useState } from "react";
import { Puzzle } from "@/lib/puzzle";
import HowToPlay from "./HowToPlay";
import AnswerModal from "./AnswerModal";

interface HeaderProps {
  puzzleNumber: number;
  puzzle: Puzzle;
  onNewGame?: () => void;
}

export default function Header({ puzzleNumber, puzzle, onNewGame }: HeaderProps) {
  const [showHelp, setShowHelp] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <>
      <header className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950" role="banner">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHelp(true)}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
            aria-label="How to play"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </button>

          <button
            onClick={() => setShowAnswer(true)}
            className="px-3 h-9 inline-flex items-center justify-center rounded-full text-xs font-semibold uppercase tracking-wide bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
            aria-label="Reveal puzzle answer"
            title="Reveal puzzle answer"
          >
            Answer
          </button>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-black tracking-[0.2em] uppercase text-neutral-900 dark:text-neutral-100">
            Scarcity
          </h1>
          <p className="text-[11px] font-medium text-neutral-400 dark:text-neutral-500 tracking-widest uppercase">
            #{puzzleNumber}{puzzle.isFeast ? " · Feast" : ""}
          </p>
        </div>

        {onNewGame ? (
          <button
            onClick={onNewGame}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
            aria-label="New random game"
            title="New random game"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
              <path d="M21.5 2v6h-6" />
              <path d="M2.5 22v-6h6" />
              <path d="M2.5 11.5a10 10 0 0 1 18.8-4.3" />
              <path d="M21.5 12.5a10 10 0 0 1-18.8 4.2" />
            </svg>
          </button>
        ) : (
          <div className="w-9" />
        )}
      </header>

      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
      {showAnswer && <AnswerModal puzzle={puzzle} onClose={() => setShowAnswer(false)} />}
    </>
  );
}
