import type { ReactNode } from 'react'

type ToolButtonProps = {
  label: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

/** A chunky top bar button. Children are the paths of its 24 × 24 line icon. */
function ToolButton({ label, disabled, onClick, children }: ToolButtonProps) {
  return (
    <button className="block-button tool-button" type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{children}</svg>
    </button>
  )
}

export default ToolButton
