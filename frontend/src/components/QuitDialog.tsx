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
    <dialog ref={dialogRef} className="quit-dialog" tabIndex={-1} aria-labelledby="quit-title" onClose={onCancel}>
      <h2 id="quit-title">Are you sure you want to quit?</h2>
      <button className="block-button block-button-yellow" type="button" onClick={cancel}>Cancel</button>
      <button className="block-button block-button-yellow" type="button" onClick={onQuit}>Quit</button>
    </dialog>
  )
}

export default QuitDialog
