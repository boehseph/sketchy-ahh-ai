import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { Point } from '../utils/strokeConversion'

export type DrawingCanvasHandle = {
  clear: () => void
  getStrokes: () => Point[][]
}

type DrawingCanvasProps = {
  enabled: boolean
  onStrokeEnd?: () => void
}

const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(function DrawingCanvas(
  { enabled, onStrokeEnd },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Resizing a canvas erases it, so make it as big as the window can get and let the frame crop it.
  const [size] = useState(() => ({
    width: Math.max(window.screen.width, window.innerWidth),
    height: Math.max(window.screen.height, window.innerHeight),
    pixelRatio: window.devicePixelRatio,
  }))
  const isDrawingRef = useRef(false)
  const strokesRef = useRef<Point[][]>([])

  const clear = useCallback(() => {
    strokesRef.current = []
    const context = canvasRef.current?.getContext('2d')
    if (!context) return

    context.setTransform(size.pixelRatio, 0, 0, size.pixelRatio, 0, 0)
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, size.width, size.height)
    context.strokeStyle = '#000000'
    context.lineWidth = 8
    context.lineCap = 'round'
    context.lineJoin = 'round'
  }, [size])

  useEffect(() => {
    clear()
  }, [clear])

  useImperativeHandle(ref, () => ({
    clear,
    getStrokes: () => strokesRef.current,
  }), [clear])

  const getCanvasPoint = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const bounds = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
  }

  const beginStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    // Only the main mouse button or the first finger draws.
    if (!enabled || !event.isPrimary || event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = getCanvasPoint(event)
    const context = canvasRef.current?.getContext('2d')
    if (!context) return

    isDrawingRef.current = true
    strokesRef.current.push([point])
    context.beginPath()
    context.arc(point.x, point.y, context.lineWidth / 2, 0, Math.PI * 2)
    context.fillStyle = context.strokeStyle
    context.fill()
  }

  const continueStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = strokesRef.current.at(-1)
    if (!enabled || !event.isPrimary || !isDrawingRef.current || !stroke) return
    event.preventDefault()
    const point = getCanvasPoint(event)
    const lastPoint = stroke[stroke.length - 1]
    const context = canvasRef.current?.getContext('2d')
    if (!context) return

    context.beginPath()
    context.moveTo(lastPoint.x, lastPoint.y)
    context.lineTo(point.x, point.y)
    context.stroke()
    stroke.push(point)
  }

  const endStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    // Lifting the pointer also fires pointerleave, so only the first event ends the stroke.
    if (!event.isPrimary || !isDrawingRef.current) return
    isDrawingRef.current = false
    if (enabled) onStrokeEnd?.()
  }

  return (
    <div className={'canvas-frame ' + (!enabled ? 'canvas-locked' : '')}>
      <canvas
        ref={canvasRef}
        className="drawing-canvas"
        width={size.width * size.pixelRatio}
        height={size.height * size.pixelRatio}
        style={{ width: size.width, height: size.height }}
        aria-label="Drawing canvas"
        onPointerDown={beginStroke}
        onPointerMove={continueStroke}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
        onPointerLeave={endStroke}
      />
    </div>
  )
})

export default DrawingCanvas
