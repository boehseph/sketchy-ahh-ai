import { useEffect, useRef } from 'react'
import exampleData from '../data/examples.json'
import { isCorrect } from '../utils/gameState'
import type { Round } from '../utils/gameState'
import Doodle from './Doodle'

const examples: Record<string, string[]> = exampleData
const MATCH_NAMES = ['Closest match', '2nd closest match', '3rd closest match']

function describeConfidence(confidence: number) {
  if (confidence < 0.01) return 'under 1% sure'
  if (confidence > 0.99) return 'over 99% sure'
  return Math.round(confidence * 100) + '% sure'
}

function describeOutcome({ word, drawing, predictions }: Round) {
  if (!drawing) return 'You left this one blank.'
  if (!predictions) return "The models didn't get to guess."
  const cnn = isCorrect(predictions.cnn, word)
  const mlp = isCorrect(predictions.mlp, word)
  if (cnn && mlp) return 'Both models got it.'
  if (cnn || mlp) return `Only the ${cnn ? 'CNN' : 'MLP'} got it.`
  return 'Neither model got it.'
}

function DrawingDetail({ round, onClose }: { round: Round; onClose: () => void }) {
  const { word, drawing, predictions } = round
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
    // showModal() focuses the Back button, which draws a focus outline around it on phones.
    dialogRef.current?.focus()
  }, [])

  // The browser's close event can arrive late, so don't wait for it. Closing first returns focus to the card.
  const close = () => {
    dialogRef.current?.close()
    onClose()
  }

  return (
    <dialog ref={dialogRef} className="detail" tabIndex={-1} aria-labelledby="detail-title" onCancel={close} onClose={onClose}>
      <header>
        <button className="button detail-back" type="button" onClick={close}>Back</button>
        <h2 id="detail-title">Your word was <strong>{word}</strong></h2>
        <p>{describeOutcome(round)}</p>
        {drawing && <div className="sheet"><Doodle path={drawing} /></div>}
      </header>

      {predictions && (
        <section>
          <h3>What they saw</h3>
          {(['cnn', 'mlp'] as const).map((model) => (
            <div className="detail-matches" key={model}>
              <h4 className="scribble">{model.toUpperCase()}</h4>
              <ol>
                {predictions[model].map(({ label, confidence }, index) => (
                  <li key={label}>
                    <Doodle path={examples[label][0]} behind={drawing} />
                    <strong>{label}</strong>
                    <span>{MATCH_NAMES[index]}</span>
                    <span>{describeConfidence(confidence)}</span>
                    <i className="confidence" style={{ width: `${confidence * 100}%` }} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      )}

      <section>
        <h3>How everyone else draws {word}</h3>
        <p>The models learned from drawings like these.</p>
        <div className="detail-examples">
          {examples[word].map((path) => <Doodle key={path} path={path} />)}
        </div>
        <p className="detail-credit">
          Examples from the <a href="https://github.com/googlecreativelab/quickdraw-dataset">Quick, Draw! Dataset</a> by
          Google, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, resized.
        </p>
      </section>
    </dialog>
  )
}

export default DrawingDetail
