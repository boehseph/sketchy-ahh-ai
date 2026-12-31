import { DRAWING_SECONDS, EARLY_WIN_CONFIDENCE, PROMPTS, ROUND_COUNT } from '../constants/game.ts'
import type { ModelPredictions, Prediction } from '../services/prediction.ts'

/** The drawing is an SVG path, or null when nothing was drawn. */
export type Round = { word: string; drawing: string | null; predictions: ModelPredictions | null }

export type Game = {
  // 'judging' waits for the final guess after time runs out; 'roundOver' shows the outcome briefly.
  screen: 'landing' | 'card' | 'drawing' | 'judging' | 'roundOver' | 'results'
  words: string[]
  rounds: Round[]
  secondsLeft: number
  drawing: string | null
  predictions: ModelPredictions | null
  error: string | null
  quitting: boolean
}

export type GameAction =
  | { type: 'start'; words: string[] }
  | { type: 'draw' }
  | { type: 'tick' }
  | { type: 'drew'; drawing: string | null }
  | { type: 'guess'; predictions: ModelPredictions | null }
  | { type: 'guessFailed'; error: string }
  | { type: 'clear' }
  | { type: 'skip' }
  | { type: 'next' }
  | { type: 'askQuit' }
  | { type: 'cancelQuit' }
  | { type: 'quit' }

export const initialGame: Game = {
  screen: 'landing',
  words: [],
  rounds: [],
  secondsLeft: DRAWING_SECONDS,
  drawing: null,
  predictions: null,
  error: null,
  quitting: false,
}

export function pickWords() {
  const pool = [...PROMPTS]
  return Array.from({ length: ROUND_COUNT }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
}

export function isCorrect(guesses: Prediction[] | undefined, word: string) {
  return guesses?.[0].label === word
}

function finishRound(game: Game): Game {
  const rounds = [...game.rounds, { word: game.words[game.rounds.length], drawing: game.drawing, predictions: game.predictions }]
  return { ...game, rounds, screen: rounds.length === game.words.length ? 'results' : 'card' }
}

/** Ignores actions that don't fit the current screen, such as a guess that arrives after a skip. */
export function gameReducer(game: Game, action: GameAction): Game {
  const { screen } = game

  switch (action.type) {
    case 'start':
      return { ...initialGame, screen: 'card', words: action.words }
    case 'draw':
      if (screen !== 'card') return game
      return { ...game, screen: 'drawing', secondsLeft: DRAWING_SECONDS, drawing: null, predictions: null, error: null }
    case 'tick':
      if (screen !== 'drawing') return game
      return { ...game, secondsLeft: game.secondsLeft - 1, screen: game.secondsLeft <= 1 ? 'judging' : 'drawing' }
    case 'drew':
      return screen === 'drawing' || screen === 'judging' ? { ...game, drawing: action.drawing } : game
    case 'guess': {
      if (screen !== 'drawing' && screen !== 'judging') return game
      const { predictions } = action
      const word = game.words[game.rounds.length]
      const wonEarly = [predictions?.cnn, predictions?.mlp].some(
        (guesses) => isCorrect(guesses, word) && guesses![0].confidence >= EARLY_WIN_CONFIDENCE,
      )
      return { ...game, predictions, error: null, screen: wonEarly || screen === 'judging' ? 'roundOver' : screen }
    }
    case 'guessFailed':
      if (screen !== 'drawing' && screen !== 'judging') return game
      return { ...game, predictions: null, error: action.error, screen: screen === 'judging' ? 'roundOver' : screen }
    case 'clear':
      return screen === 'drawing' ? { ...game, drawing: null, predictions: null, error: null } : game
    case 'skip':
      return screen === 'drawing' ? finishRound(game) : game
    case 'next':
      return screen === 'roundOver' ? finishRound(game) : game
    case 'askQuit':
      return { ...game, quitting: true }
    case 'cancelQuit':
      return { ...game, quitting: false }
    case 'quit':
      return initialGame
  }
}
