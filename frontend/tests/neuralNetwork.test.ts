import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { PROMPTS } from '../src/constants/game.ts'
import { loadLayers, runModel } from '../src/utils/neuralNetwork.ts'
import type { SavedLayer } from '../src/utils/neuralNetwork.ts'

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as unknown
const models = read('../src/data/models.json') as { categories: string[]; cnn: SavedLayer[]; mlp: SavedLayer[] }
const check = read('./model-check.json') as { images: number[][]; cnn: number[][]; mlp: number[][] }

for (const name of ['cnn', 'mlp'] as const) {
  test(`the ${name} gives the same answers as in PyTorch`, () => {
    const layers = loadLayers(models[name])
    check.images.forEach((image, index) => {
      const answers = runModel(layers, Uint8Array.from(image))
      assert.equal(answers.length, models.categories.length)
      answers.forEach((answer, category) => assert.ok(Math.abs(answer - check[name][index][category]) < 1e-4))
    })
  })
}

test('the game asks for exactly the words the models know', () => {
  assert.deepEqual([...PROMPTS].sort(), [...models.categories].sort())
})
