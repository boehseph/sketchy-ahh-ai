import modelsUrl from '../data/models.json?url'
import { loadLayers, runModel } from '../utils/neuralNetwork.ts'
import type { Layer, SavedLayer } from '../utils/neuralNetwork.ts'

export type Prediction = {
  label: string
  confidence: number
}

/** Each model's guesses, best first. */
export type ModelPredictions = {
  cnn: Prediction[]
  mlp: Prediction[]
}

type Models = { categories: string[]; cnn: Layer[]; mlp: Layer[] }

const LOAD_WAIT_MS = 5000
let models: Promise<Models> | null = null

/** Downloads the models once. After a failure, the next call tries again. */
export function loadModels(): Promise<Models> {
  models ??= fetch(modelsUrl)
    .then(async (response) => {
      if (!response.ok) throw new Error()
      const saved = await response.json() as { categories: string[]; cnn: SavedLayer[]; mlp: SavedLayer[] }
      return { categories: saved.categories, cnn: loadLayers(saved.cnn), mlp: loadLayers(saved.mlp) }
    })
    .catch(() => {
      models = null
      throw new Error("Can't load the models right now.")
    })
  return models
}

export async function predictDrawing(pixels: Uint8Array): Promise<ModelPredictions> {
  // On a slow connection, give up on this guess but let the download finish.
  const tooSlow = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('The models are still loading.')), LOAD_WAIT_MS)
  })
  const { categories, cnn, mlp } = await Promise.race([loadModels(), tooSlow])

  const topThree = (layers: Layer[]) => runModel(layers, pixels)
    .map((confidence, index) => ({ label: categories[index], confidence }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3)
  return { cnn: topThree(cnn), mlp: topThree(mlp) }
}
