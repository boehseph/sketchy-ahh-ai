import { useCallback, useEffect, useReducer, useRef } from 'react'
import './App.css'
import DrawingCanvas from './components/DrawingCanvas'
import type { DrawingCanvasHandle } from './components/DrawingCanvas'
import Landing from './components/Landing'
import ModelGuess from './components/ModelGuess'
import QuitDialog from './components/QuitDialog'
import Results from './components/Results'
import ToolButton from './components/ToolButton'
import { DRAWING_SECONDS, ROUND_OVER_MS, SLIDE_MS } from './constants/game'
import { loadModels, predictDrawing } from './services/prediction'
import { gameReducer, initialGame, pickWords } from './utils/gameState'
import { slide } from './utils/slide'
import { strokesTo28By28, strokesToPath } from './utils/strokeConversion'

function App() {
  const drawingCanvasRef = useRef<DrawingCanvasHandle>(null)
  const latestRequestRef = useRef(0)
  const [game, dispatch] = useReducer(gameReducer, initialGame)
  const { screen, words, rounds, secondsLeft, predictions, error, quitting } = game
  const word = words[rounds.length]

  const guessDrawing = useCallback(async () => {
    // Answers can arrive out of order, so only the newest request may update the guesses.
    const request = ++latestRequestRef.current
    const strokes = drawingCanvasRef.current?.getStrokes() ?? []
    const pixels = strokesTo28By28(strokes)
    dispatch({ type: 'drew', drawing: strokesToPath(strokes) })

    // The models always pick a category, even for a blank canvas, so don't ask them.
    if (!pixels) {
      dispatch({ type: 'guess', predictions: null })
      return
    }

    try {
      const guesses = await predictDrawing(pixels)
      if (request === latestRequestRef.current) dispatch({ type: 'guess', predictions: guesses })
    } catch (error) {
      if (request !== latestRequestRef.current) return
      dispatch({ type: 'guessFailed', error: error instanceof Error ? error.message : 'Unable to classify the drawing.' })
    }
  }, [])

  // Start the download early, so the models are ready for the first drawing.
  useEffect(() => {
    loadModels().catch(() => {})
  }, [])

  useEffect(() => {
    if (screen !== 'drawing' || quitting) return
    // The first second starts once the red page is out of the way.
    const wait = secondsLeft === DRAWING_SECONDS ? 1000 + SLIDE_MS : 1000
    const timer = window.setTimeout(() => dispatch({ type: 'tick' }), wait)
    return () => window.clearTimeout(timer)
  }, [screen, secondsLeft, quitting])

  useEffect(() => {
    if (screen === 'judging') void guessDrawing()
  }, [screen, guessDrawing])

  useEffect(() => {
    if (screen !== 'roundOver' || quitting) return
    const timer = window.setTimeout(() => slide(() => dispatch({ type: 'next' })), ROUND_OVER_MS)
    return () => window.clearTimeout(timer)
  }, [screen, quitting])

  const startGame = () => slide(() => dispatch({ type: 'start', words: pickWords() }))

  const startDrawing = () => {
    latestRequestRef.current += 1
    slide(() => dispatch({ type: 'draw' }))
  }

  const clearDrawing = () => {
    latestRequestRef.current += 1
    drawingCanvasRef.current?.clear()
    dispatch({ type: 'clear' })
  }

  // slide() needs each screen to be its own element, so the two <main> screens below have keys.
  if (screen === 'landing') {
    return <Landing onStart={startGame} />
  }

  if (screen === 'card') {
    return (
      <main key="card" className="word-card">
        <div className="sheet">
          <p>Drawing {rounds.length + 1} of {words.length}</p>
          <h1>Draw <strong>{word}</strong></h1>
          <p>You have {DRAWING_SECONDS} seconds.</p>
          <button className="button button-primary" type="button" autoFocus onClick={startDrawing}>I'm ready</button>
        </div>
      </main>
    )
  }

  if (screen === 'results') {
    return <Results rounds={rounds} onPlayAgain={startGame} onQuit={() => slide(() => dispatch({ type: 'quit' }))} />
  }

  const canDraw = screen === 'drawing'
  const isLastRound = rounds.length === words.length - 1

  return (
    <main key="drawing" className="drawing-screen">
      <header className="top-bar">
        <h1>Draw <strong>{word}</strong></h1>
        <div className="clock" role="timer" aria-label={secondsLeft + ' seconds remaining'}>
          00:{secondsLeft.toString().padStart(2, '0')}
        </div>
        <div className="tools">
          <ToolButton label="Clear drawing" disabled={!canDraw} onClick={clearDrawing}>
            <path d="M9 19 3.5 13.5 13.5 3.5 20.5 10.5 12 19H9ZM8 9l7 7M12 19h9" />
          </ToolButton>
          {!isLastRound && (
            <ToolButton label="Skip this drawing" disabled={!canDraw} onClick={() => slide(() => dispatch({ type: 'skip' }))}>
              <path d="M3 5.5 11 12 3 18.5ZM12.5 5.5 20.5 12 12.5 18.5Z" />
            </ToolButton>
          )}
          <ToolButton label="Quit" disabled={!canDraw} onClick={() => dispatch({ type: 'askQuit' })}>
            <path d="M4 4 20 20M20 4 4 20" />
          </ToolButton>
        </div>
        <div className="time-left" style={{ transform: `scaleX(${secondsLeft / DRAWING_SECONDS})` }} />
      </header>

      <div className="drawing-area">
        <DrawingCanvas ref={drawingCanvasRef} enabled={canDraw} onStrokeEnd={guessDrawing} />

        <div className="guesses" aria-live="polite">
          {error ? <p className="guess">{error}</p> : (
            <>
              <ModelGuess name="CNN" guesses={predictions?.cnn} word={word} roundOver={screen === 'roundOver'} />
              <ModelGuess name="MLP" guesses={predictions?.mlp} word={word} roundOver={screen === 'roundOver'} />
            </>
          )}
        </div>
      </div>

      {quitting && <QuitDialog onCancel={() => dispatch({ type: 'cancelQuit' })} onQuit={() => dispatch({ type: 'quit' })} />}
    </main>
  )
}

export default App
