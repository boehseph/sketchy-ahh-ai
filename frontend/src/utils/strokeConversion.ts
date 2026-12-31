export type Point = { x: number; y: number }

// Google drew the training bitmaps this way: scale the longer side to 255 units, center the drawing
// on a 304 unit square, and use lines 16 units wide. The models lose accuracy if this differs.
const OUTPUT_SIZE = 28
const DRAWING_UNITS = 255
const FRAME_UNITS = 304
const LINE_UNITS = 16

/** Scales strokes so their longer side is 255 units, centered on a 255 unit square. */
function fitStrokes(strokes: Point[][]): Point[][] {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const { x, y } of strokes.flat()) {
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }

  // A single dot has no width or height, so avoid dividing by zero.
  const scale = DRAWING_UNITS / Math.max(maxX - minX, maxY - minY, 1)
  const fit = (value: number, min: number, max: number) => (value - (min + max) / 2) * scale + DRAWING_UNITS / 2
  return strokes.map((stroke) => stroke.map(({ x, y }) => ({ x: fit(x, minX, maxX), y: fit(y, minY, maxY) })))
}

/** Returns an SVG path on a 255 unit square, or null when nothing has been drawn. */
export function strokesToPath(strokes: Point[][]): string | null {
  if (strokes.length === 0) return null
  return fitStrokes(strokes).map((stroke) => {
    const points = stroke.map(({ x, y }) => Math.round(x) + ' ' + Math.round(y))
    // Drawing a line back to the first point makes single dots visible.
    return 'M' + points[0] + 'L' + points.join(' ')
  }).join('')
}

/** Redraws strokes as a row-major 28 × 28 bitmap with light lines on a dark background. */
export function strokesTo28By28(strokes: Point[][]): Uint8Array | null {
  const canvas = document.createElement('canvas')
  canvas.width = OUTPUT_SIZE
  canvas.height = OUTPUT_SIZE
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context || strokes.length === 0) return null

  context.fillStyle = '#000000'
  context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
  context.scale(OUTPUT_SIZE / FRAME_UNITS, OUTPUT_SIZE / FRAME_UNITS)
  context.translate((FRAME_UNITS - DRAWING_UNITS) / 2, (FRAME_UNITS - DRAWING_UNITS) / 2)
  context.strokeStyle = '#ffffff'
  context.lineWidth = LINE_UNITS
  context.lineCap = 'round'
  context.lineJoin = 'round'

  for (const stroke of fitStrokes(strokes)) {
    context.beginPath()
    context.moveTo(stroke[0].x, stroke[0].y)
    for (const { x, y } of stroke) context.lineTo(x, y)
    context.stroke()
  }

  // The bitmap is gray, so the red channel of each RGBA pixel is its brightness.
  const { data } = context.getImageData(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
  return Uint8Array.from({ length: OUTPUT_SIZE * OUTPUT_SIZE }, (_, index) => data[index * 4])
}
