import type { Prediction } from '../services/prediction'
import { isCorrect } from '../utils/gameState'

type ModelGuessProps = {
  name: string
  guesses?: Prediction[]
  word: string
  roundOver: boolean
}

function ModelGuess({ name, guesses, word, roundOver }: ModelGuessProps) {
  let message = '...'
  if (roundOver) message = isCorrect(guesses, word) ? `Got it: ${word}!` : 'No idea, sorry.'
  else if (guesses) message = `Maybe ${guesses.map((guess) => guess.label).join(', ')}`

  return <p className="guess"><strong>{name}</strong> {message}</p>
}

export default ModelGuess
