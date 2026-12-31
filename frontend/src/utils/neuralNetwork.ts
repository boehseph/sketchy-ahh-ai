export type Layer =
  | { type: 'flatten' | 'relu' | 'pool' }
  | { type: 'linear'; outputs: number; weight: Float32Array; bias: Float32Array }
  | { type: 'conv'; outputs: number; kernel: number; padding: number; weight: Float32Array; bias: Float32Array }

/** Layers as export_web.py saves them, with weights as base64 text. */
export type SavedLayer = {
  type: string
  outputs?: number
  kernel?: number
  padding?: number
  weight?: string
  bias?: string
}

function decode(text = '') {
  const bytes = Uint8Array.from(atob(text), (character) => character.charCodeAt(0))
  return new Float32Array(bytes.buffer)
}

export function loadLayers(layers: SavedLayer[]) {
  return layers.map((layer) => ({ ...layer, weight: decode(layer.weight), bias: decode(layer.bias) }) as Layer)
}

/** Runs a 28 × 28 drawing through a trained model. Returns how likely each category is, adding up to 1. */
export function runModel(layers: Layer[], pixels: Uint8Array): number[] {
  let values = Float32Array.from(pixels, (pixel) => pixel / 255)
  // Images are stored one channel after another, row by row.
  let channels = 1
  let size = 28

  for (const layer of layers) {
    if (layer.type === 'relu') {
      values = values.map((value) => Math.max(value, 0))
    } else if (layer.type === 'linear') {
      const inputs = values
      values = layer.bias.map((bias, output) => {
        let sum = bias
        for (let i = 0; i < inputs.length; i++) sum += inputs[i] * layer.weight[output * inputs.length + i]
        return sum
      })
    } else if (layer.type === 'pool') {
      const pooledSize = Math.floor(size / 2)
      const pooled = new Float32Array(channels * pooledSize * pooledSize)
      for (let i = 0; i < pooled.length; i++) {
        const channel = Math.floor(i / (pooledSize * pooledSize))
        const row = Math.floor(i / pooledSize) % pooledSize
        const corner = (channel * size + row * 2) * size + (i % pooledSize) * 2
        pooled[i] = Math.max(values[corner], values[corner + 1], values[corner + size], values[corner + size + 1])
      }
      values = pooled
      size = pooledSize
    } else if (layer.type === 'conv') {
      const { outputs, kernel, padding, weight, bias } = layer
      const newSize = size + 2 * padding - kernel + 1
      const result = new Float32Array(outputs * newSize * newSize)
      for (let output = 0, i = 0; output < outputs; output++) {
        for (let y = 0; y < newSize; y++) {
          for (let x = 0; x < newSize; x++, i++) {
            let sum = bias[output]
            for (let channel = 0; channel < channels; channel++) {
              for (let ky = 0; ky < kernel; ky++) {
                const row = y + ky - padding
                if (row < 0 || row >= size) continue
                for (let kx = 0; kx < kernel; kx++) {
                  const column = x + kx - padding
                  if (column < 0 || column >= size) continue
                  sum += values[(channel * size + row) * size + column] *
                    weight[((output * channels + channel) * kernel + ky) * kernel + kx]
                }
              }
            }
            result[i] = sum
          }
        }
      }
      values = result
      channels = outputs
      size = newSize
    }
  }

  // Softmax. Subtracting the highest score first keeps the numbers small enough to calculate.
  const highest = Math.max(...values)
  const exponentials = Array.from(values, (value) => Math.exp(value - highest))
  const total = exponentials.reduce((sum, value) => sum + value, 0)
  return exponentials.map((value) => value / total)
}
