"use client";

import { useReducer, useCallback, useEffect, useRef } from "react";
import { GameState, gameReducer, createInitialState, MIN_WORD_LENGTH } from "@/lib/game";
import { Puzzle } from "@/lib/puzzle";
import { isValidWord } from "@/lib/dictionary";
import { calculateScore, getWordScore, getWordScoreBreakdown, ScoreBreakdown, WordScoreBreakdown } from "@/lib/scoring";

const STORAGE_KEY_PREFIX = "scarcity-game-";

function saveState(dateStr: string, state: GameState) {
  try {
    localStorage.setItem(
      STORAGE_KEY_PREFIX + dateStr,
      JSON.stringify({
        words: state.words,
        remainingLetters: state.remainingLetters,
        gameOver: state.gameOver,
      })
    );
  } catch {}
}

function loadState(dateStr: string, puzzle: Puzzle): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + dateStr);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return {
      puzzle,
      remainingLetters: saved.remainingLetters,
      words: saved.words,
      currentInput: "",
      gameOver: saved.gameOver,
    };
  } catch {
    return null;
  }
}

export interface GameHook {
  state: GameState;
  typeLetter: (letter: string) => void;
  backspace: () => void;
  submitWord: () => "ok" | "too-short" | "invalid" | "duplicate" | "at-limit";
  clearWord: (index: number) => void;
  clearInput: () => void;
  endGame: () => void;
  score: ScoreBreakdown;
  wordScores: number[];
  wordBreakdowns: WordScoreBreakdown[];
  canSubmit: boolean;
  inputError: string | null;
}

export function useGame(puzzle: Puzzle): GameHook {
  const [state, dispatch] = useReducer(gameReducer, puzzle, (p) => {
    return createInitialState(p);
  });

  const initialized = useRef(false);
  const currentPuzzleDate = useRef(puzzle.date);

  // Reset when puzzle changes (e.g., New Game)
  useEffect(() => {
    if (currentPuzzleDate.current !== puzzle.date) {
      currentPuzzleDate.current = puzzle.date;
      initialized.current = false;
    }
    if (initialized.current) return;
    initialized.current = true;
    const saved = loadState(puzzle.date, puzzle);
    if (saved) {
      dispatch({ type: "RESTORE", state: saved });
    } else {
      dispatch({ type: "RESTORE", state: createInitialState(puzzle) });
    }
  }, [puzzle]);

  // Save to localStorage on every state change
  useEffect(() => {
    if (initialized.current) {
      saveState(puzzle.date, state);
    }
  }, [state, puzzle.date]);

  const typeLetter = useCallback((letter: string) => {
    dispatch({ type: "TYPE_LETTER", letter });
  }, []);

  const backspace = useCallback(() => {
    dispatch({ type: "BACKSPACE" });
  }, []);

  const submitWord = useCallback((): "ok" | "too-short" | "invalid" | "duplicate" | "at-limit" => {
    if (state.words.length >= puzzle.wordLimit) return "at-limit";
    if (state.currentInput.length < MIN_WORD_LENGTH) return "too-short";
    if (state.words.includes(state.currentInput)) return "duplicate";
    if (!isValidWord(state.currentInput)) return "invalid";
    dispatch({ type: "SUBMIT_WORD", isValid: true });
    return "ok";
  }, [puzzle.wordLimit, state.currentInput, state.words]);

  const clearWord = useCallback((index: number) => {
    dispatch({ type: "CLEAR_WORD", index });
  }, []);

  const clearInput = useCallback(() => {
    dispatch({ type: "CLEAR_INPUT" });
  }, []);

  const endGame = useCallback(() => {
    dispatch({ type: "END_GAME" });
  }, []);

  const score = calculateScore(state.words, puzzle, state.remainingLetters);
  const wordScores = state.words.map((w) => getWordScore(w, puzzle));
  const wordBreakdowns = state.words.map((w) => getWordScoreBreakdown(w, puzzle));

  // Determine if current input could be submitted
  let inputError: string | null = null;
  if (state.currentInput.length > 0 && state.currentInput.length < MIN_WORD_LENGTH) {
    inputError = `Min ${MIN_WORD_LENGTH} letters`;
  }

  const canSubmit =
    state.currentInput.length >= MIN_WORD_LENGTH &&
    !state.gameOver &&
    state.words.length < puzzle.wordLimit;

  // Handle physical keyboard
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (state.gameOver) return;
      // Ignore if user is in an input field
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === "Backspace") {
        e.preventDefault();
        dispatch({ type: "BACKSPACE" });
      } else if (e.key === "Enter") {
        e.preventDefault();
        // Inline submit logic to avoid stale closure
        if (state.words.length >= puzzle.wordLimit) return;
        if (state.currentInput.length < MIN_WORD_LENGTH) return;
        if (state.words.includes(state.currentInput)) return;
        if (!isValidWord(state.currentInput)) return;
        dispatch({ type: "SUBMIT_WORD", isValid: true });
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        dispatch({ type: "TYPE_LETTER", letter: e.key.toLowerCase() });
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [puzzle.wordLimit, state.gameOver, state.currentInput, state.words]);

  return {
    state,
    typeLetter,
    backspace,
    submitWord,
    clearWord,
    clearInput,
    endGame,
    score,
    wordScores,
    wordBreakdowns,
    canSubmit,
    inputError,
  };
}
