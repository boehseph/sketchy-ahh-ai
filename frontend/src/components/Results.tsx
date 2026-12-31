import { useState } from 'react'
import { isCorrect } from '../utils/gameState'
import type { Round } from '../utils/gameState'
import Doodle from './Doodle'
import DrawingDetail from './DrawingDetail'
import ToolButton from './ToolButton'

const MODELS = ['cnn', 'mlp'] as const

type ResultsProps = {
  rounds: Round[]
  onPlayAgain: () => void
  onQuit: () => void
}

function Results({ rounds, onPlayAgain, onQuit }: ResultsProps) {
  const [selected, setSelected] = useState<Round | null>(null)
  const score = (model: 'cnn' | 'mlp') => rounds.filter((round) => isCorrect(round.predictions?.[model], round.word)).length

  return (
    <main className="results">
      <div className="results-quit">
        <ToolButton label="Quit" onClick={onQuit}><path d="M4 4 20 20M20 4 4 20" /></ToolButton>
      </div>
      <header>
        <div>
          <h1>That's all {rounds.length}!</h1>
          <p>Open a drawing to see what each model guessed.</p>
        </div>
        <ul className="grades">
          {MODELS.map((model) => (
            <li key={model}>
              <span className="scribble">{model.toUpperCase()}</span>
              <strong aria-label={`${score(model)} out of ${rounds.length}`}>{score(model)}/{rounds.length}</strong>
            </li>
          ))}
        </ul>
      </header>
      <ul className="results-grid">
        {rounds.map((round) => (
          <li key={round.word}>
            <button className="result-card" type="button" onClick={() => setSelected(round)}>
              <Doodle path={round.drawing ?? ''} />
              <strong>{round.word}</strong>
              <span>
                {MODELS.map((model) => (
                  <span key={model}>{model.toUpperCase()} <b>{isCorrect(round.predictions?.[model], round.word) ? '✓' : '✕'}</b></span>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button className="button button-primary" type="button" onClick={onPlayAgain}>Play again</button>

      {selected && <DrawingDetail round={selected} onClose={() => setSelected(null)} />}
    </main>
  )
}

export default Results
