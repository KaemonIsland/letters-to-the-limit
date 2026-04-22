import { Puzzle } from "./puzzle";
import { WORD_LIMIT, MIN_WORD_LENGTH } from "./settings";

export { WORD_LIMIT, MIN_WORD_LENGTH };

export interface GameState {
  puzzle: Puzzle;
  remainingLetters: Record<string, number>;
  words: string[];
  currentInput: string;
  gameOver: boolean;
}

export type GameAction =
  | { type: "TYPE_LETTER"; letter: string }
  | { type: "BACKSPACE" }
  | { type: "SUBMIT_WORD"; isValid: boolean }
  | { type: "CLEAR_WORD"; index: number }
  | { type: "END_GAME" }
  | { type: "CLEAR_INPUT" }
  | { type: "RESTORE"; state: GameState };

export function createInitialState(puzzle: Puzzle): GameState {
  return {
    puzzle,
    remainingLetters: { ...puzzle.letterPool },
    words: [],
    currentInput: "",
    gameOver: false,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "TYPE_LETTER": {
      if (state.gameOver) return state;
      if (state.words.length >= state.puzzle.wordLimit && state.currentInput === "") return state;

      const letter = action.letter.toLowerCase();
      const remaining = state.remainingLetters[letter];
      if (remaining === undefined || remaining <= 0) return state;

      // Check how many of this letter are already in current input
      const usedInInput = state.currentInput.split("").filter((c) => c === letter).length;
      if (usedInInput >= remaining) return state;

      return {
        ...state,
        currentInput: state.currentInput + letter,
      };
    }

    case "BACKSPACE": {
      if (state.gameOver || state.currentInput.length === 0) return state;
      return {
        ...state,
        currentInput: state.currentInput.slice(0, -1),
      };
    }

    case "SUBMIT_WORD": {
      if (state.gameOver) return state;
      if (state.currentInput.length < MIN_WORD_LENGTH) return state;
      if (state.words.length >= state.puzzle.wordLimit) return state;
      if (!action.isValid) return state;
      if (state.words.includes(state.currentInput)) return state; // no dupes

      // Deduct letters from pool
      const newRemaining = { ...state.remainingLetters };
      for (const char of state.currentInput) {
        newRemaining[char]--;
      }

      return {
        ...state,
        remainingLetters: newRemaining,
        words: [...state.words, state.currentInput],
        currentInput: "",
      };
    }

    case "CLEAR_WORD": {
      if (state.gameOver) return state;
      const word = state.words[action.index];
      if (!word) return state;

      // Return letters to pool
      const newRemaining = { ...state.remainingLetters };
      for (const char of word) {
        newRemaining[char]++;
      }

      return {
        ...state,
        remainingLetters: newRemaining,
        words: state.words.filter((_, i) => i !== action.index),
      };
    }

    case "CLEAR_INPUT": {
      return { ...state, currentInput: "" };
    }

    case "END_GAME": {
      return { ...state, gameOver: true, currentInput: "" };
    }

    case "RESTORE": {
      return action.state;
    }

    default:
      return state;
  }
}
