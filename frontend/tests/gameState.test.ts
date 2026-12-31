import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DRAWING_SECONDS, EARLY_WIN_CONFIDENCE, ROUND_COUNT } from '../src/constants/game.ts'
import { gameReducer, initialGame, pickWords } from '../src/utils/gameState.ts'
import type { Game, GameAction } from '../src/utils/gameState.ts'

const guess = (cnn: string, mlp: string, confidence = 1): GameAction => ({
  type: 'guess',
  predictions: { cnn: [{ label: cnn, confidence }], mlp: [{ label: mlp, confidence }] },
})
const play = (game: Game, ...actions: GameAction[]) => actions.reduce(gameReducer, game)
const drawing = play(initialGame, { type: 'start', words: ['tent', 'cat'] }, { type: 'draw' })
const timeUp = play(drawing, ...Array.from({ length: DRAWING_SECONDS }, (): GameAction => ({ type: 'tick' })))

test('picks different words for every round', () => {
  assert.equal(new Set(pickWords()).size, ROUND_COUNT)
})

test('either model can win a round early', () => {
  assert.equal(play(drawing, guess('cat', 'dog')).screen, 'drawing')
  assert.equal(play(drawing, guess('tent', 'dog')).screen, 'roundOver')
  assert.equal(play(drawing, guess('dog', 'tent')).screen, 'roundOver')
})

test('an unsure model only wins once time is up', () => {
  const unsure = guess('tent', 'dog', EARLY_WIN_CONFIDENCE - 0.01)
  assert.equal(play(drawing, unsure).screen, 'drawing')
  assert.equal(play(drawing, guess('tent', 'dog', EARLY_WIN_CONFIDENCE)).screen, 'roundOver')
  assert.equal(play(timeUp, unsure).screen, 'roundOver')
})

test('time running out waits for one final guess, even if it is blank or fails', () => {
  assert.equal(play(drawing, { type: 'tick' }).secondsLeft, DRAWING_SECONDS - 1)
  assert.equal(timeUp.secondsLeft, 0)
  assert.equal(timeUp.screen, 'judging')
  assert.equal(play(timeUp, { type: 'guess', predictions: null }).screen, 'roundOver')
  assert.equal(play(timeUp, { type: 'guessFailed', error: 'down' }).screen, 'roundOver')
})

test('a finished round cannot be counted twice', () => {
  const next = play(drawing, guess('tent', 'dog'), guess('dog', 'dog'), { type: 'next' }, { type: 'next' }, { type: 'skip' })
  assert.equal(next.screen, 'card')
  assert.equal(next.rounds.length, 1)
  assert.equal(next.rounds[0].predictions?.cnn[0].label, 'tent')
})

test('the last round leads to results and quitting starts over', () => {
  assert.equal(play(drawing, { type: 'skip' }, { type: 'draw' }, { type: 'skip' }).screen, 'results')
  assert.deepEqual(play(drawing, { type: 'askQuit' }, { type: 'quit' }), initialGame)
})

test('results keep each drawing, and erasing or a new round starts blank', () => {
  const drew: GameAction = { type: 'drew', drawing: 'M0 0L0 0' }
  const { rounds } = play(drawing, drew, { type: 'skip' }, { type: 'draw' }, drew, { type: 'clear' }, { type: 'skip' })
  assert.deepEqual(rounds.map((round) => round.drawing), ['M0 0L0 0', null])
})

test('a failed guess clears older guesses, which were for an unfinished drawing', () => {
  const { rounds } = play(timeUp, guess('dog', 'dog'), { type: 'next' })
  assert.equal(rounds[0].predictions?.cnn[0].label, 'dog')
  const failed = play(drawing, guess('dog', 'dog'), { type: 'guessFailed', error: 'down' }, { type: 'skip' })
  assert.equal(failed.rounds[0].predictions, null)
})
