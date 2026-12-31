import { useState } from 'react'
import { isCorrect } from '../utils/gameState'
import type { Round } from '../utils/gameState'
import Doodle from './Doodle'
import DrawingDetail from './DrawingDetail'
import ToolButton from './ToolButton'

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
      <h1>Well drawn!</h1>
      <p>
        The CNN figured out {score('cnn')} of your {rounds.length} doodles, and the MLP figured out {score('mlp')}.
        <br />Select one to see what they saw.
      </p>
      <ul className="results-grid">
        {rounds.map((round) => (
          <li key={round.word}>
            <button className="block-button block-button-white result-card" type="button" onClick={() => setSelected(round)}>
              <Doodle path={round.drawing ?? ''} />
              <strong>{round.word}</strong>
              <span>
                {(['cnn', 'mlp'] as const).map((model) => (
                  <span key={model}><span className="scribble">{model.toUpperCase()}</span> {isCorrect(round.predictions?.[model], round.word) ? '✓' : '✕'}</span>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button className="block-button block-button-green" type="button" onClick={onPlayAgain}>Play Again</button>

      {selected && <DrawingDetail round={selected} onClose={() => setSelected(null)} />}
    </main>
  )
}

export default Results
