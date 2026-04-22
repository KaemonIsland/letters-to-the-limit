"use client";

import { MIN_WORD_LENGTH } from "@/lib/game";
import { useState, useEffect } from "react";

interface WordInputProps {
  currentInput: string;
  onSubmit: () => "ok" | "too-short" | "invalid" | "duplicate" | "at-limit";
  onClear: () => void;
  canSubmit: boolean;
  inputError: string | null;
  disabled?: boolean;
}

export default function WordInput({
  currentInput,
  onSubmit,
  onClear,
  canSubmit,
  disabled,
}: WordInputProps) {
  const [shake, setShake] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (feedback) {
      const t = setTimeout(() => setFeedback(null), 1500);
      return () => clearTimeout(t);
    }
  }, [feedback]);

  function handleSubmit() {
    const result = onSubmit();
    if (result === "ok") {
      setFeedback(null);
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      const messages: Record<string, string> = {
        "too-short": `Min ${MIN_WORD_LENGTH} letters`,
        invalid: "Not a valid word",
        duplicate: "Already used",
        "at-limit": "Word limit reached",
      };
      setFeedback(messages[result] || "Error");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <div
        role="status"
        aria-live="polite"
        aria-label={currentInput.length > 0 ? `Current word: ${currentInput.toUpperCase()}` : "No letters typed"}
        className={`flex items-center gap-1.5 min-h-[52px] px-3 py-2 rounded-lg border-2 w-full max-w-sm mx-auto justify-center transition-colors ${
          currentInput.length > 0
            ? "border-neutral-400 dark:border-neutral-500 bg-white dark:bg-neutral-800"
            : "border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900"
        } ${shake ? "animate-shake" : ""}`}
      >
        {currentInput.length === 0 ? (
          <span className="text-neutral-400 dark:text-neutral-500 text-sm select-none">
            Tap a letter to start…
          </span>
        ) : (
          currentInput.split("").map((char, i) => (
            <span
              key={i}
              className="inline-flex items-center justify-center w-9 h-10 sm:w-10 sm:h-11 bg-neutral-200 dark:bg-neutral-700 rounded-md font-bold text-lg sm:text-xl uppercase text-neutral-800 dark:text-neutral-100 animate-pop"
            >
              {char}
            </span>
          ))
        )}
      </div>

      {feedback && (
        <p className="text-sm text-red-500 dark:text-red-400 font-medium animate-fade-in" role="alert">
          {feedback}
        </p>
      )}

      {currentInput.length > 0 && !disabled && (
        <div className="flex gap-2">
          <button
            onClick={onClear}
            className="px-4 py-2.5 rounded-lg text-sm font-medium bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
          >
            Clear
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-emerald-500 text-white hover:bg-emerald-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-900"
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}
