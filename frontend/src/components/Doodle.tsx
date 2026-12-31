import type { CSSProperties } from 'react'

type DoodleProps = {
  /** An SVG path on a 255 × 255 square. */
  path: string
  /** Another doodle to show faintly behind this one. */
  behind?: string | null
  style?: CSSProperties
}

function Doodle({ path, behind, style }: DoodleProps) {
  return (
    <svg className="doodle" style={style} viewBox="-10 -10 275 275" aria-hidden="true">
      {behind && <path className="doodle-behind" d={behind} />}
      <path d={path} />
    </svg>
  )
}

export default Doodle
