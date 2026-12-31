import { useEffect, useRef } from 'react'

type QuitDialogProps = {
  onCancel: () => void
  onQuit: () => void
}

function QuitDialog({ onCancel, onQuit }: QuitDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
    // showModal() focuses the Cancel button, which draws a focus outline around it on phones.
    dialogRef.current?.focus()
  }, [])

  // Closing the dialog first returns focus to the button that opened it.
  const cancel = () => {
    dialogRef.current?.close()
    onCancel()
  }

  return (
    <dialog ref={dialogRef} className="quit-dialog sheet" tabIndex={-1} aria-labelledby="quit-title" onClose={onCancel}>
      <h2 id="quit-title">Quit this game?</h2>
      <button className="button" type="button" onClick={cancel}>Keep drawing</button>
      <button className="button button-primary" type="button" onClick={onQuit}>Quit</button>
    </dialog>
  )
}

export default QuitDialog
