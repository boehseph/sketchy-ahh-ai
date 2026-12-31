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
  if (roundOver) message = isCorrect(guesses, word) ? `Oh I know, it's ${word}!` : "Sorry, I couldn't guess it."
  else if (guesses) message = `I see ${guesses.map((guess) => guess.label).join(', ')}`

  return <p className="speech-bubble"><strong>{name}</strong> {message}</p>
}

export default ModelGuess
