import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { PROMPTS } from '../src/constants/game.ts'
import { strokesTo28By28, strokesToPath } from '../src/utils/strokeConversion.ts'

test('drawings are scaled to 255 units and centered', () => {
  assert.equal(strokesToPath([]), null)
  assert.equal(strokesToPath([[{ x: 100, y: 50 }, { x: 110, y: 50 }]]), 'M0 128L0 128 255 128')
  assert.equal(strokesToPath([[{ x: 7, y: 7 }]]), 'M128 128L128 128')
})

test('every word has example drawings', () => {
  const examples = JSON.parse(readFileSync(new URL('../src/data/examples.json', import.meta.url), 'utf8')) as Record<string, string[]>
  for (const word of PROMPTS) assert.equal(examples[word]?.length, 8, word)
})

test('the models get drawings at the size, position and line width they were trained on', () => {
  let scale = 1
  let offset = 0
  let lineWidth = 0
  const xs: number[] = []
  // Node has no canvas, so this stand-in records where the lines would land.
  const context = {
    fillRect: () => {},
    beginPath: () => {},
    scale: (factor: number) => { scale *= factor },
    translate: (distance: number) => { offset += scale * distance },
    moveTo: (x: number) => xs.push(offset + scale * x),
    lineTo: (x: number) => xs.push(offset + scale * x),
    stroke() { lineWidth = scale * this.lineWidth },
    getImageData: () => ({ data: Array.from({ length: 28 * 28 * 4 }, (_, index) => (index % 4 === 0 ? 9 : 0)) }),
    lineWidth: 0,
  }
  Object.assign(globalThis, { document: { createElement: () => ({ getContext: () => context }) } })

  const pixels = strokesTo28By28([[{ x: 100, y: 50 }, { x: 600, y: 300 }]])

  // 255 of 304 units wide, centered on 28 pixels, with 16 unit lines.
  assert.ok(Math.abs(Math.min(...xs) - 2.26) < 0.01)
  assert.ok(Math.abs(Math.max(...xs) - 25.74) < 0.01)
  assert.ok(Math.abs(lineWidth - 1.47) < 0.01)
  assert.deepEqual(pixels, new Uint8Array(28 * 28).fill(9))
})
