import { useRef } from 'react'
import { useDialogFocus } from '../hooks/useDialogFocus.js'

export default function Modal({ title, message, confirmLabel, cancelLabel, danger = true, onConfirm, onCancel }) {
  const boxRef = useRef(null)
  useDialogFocus(boxRef, onCancel)

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        ref={boxRef}
        className="modal-box"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-message"
      >
        <h3 id="modal-title">{title}</h3>
        <p id="modal-message">{message}</p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onCancel} data-dialog-initial>{cancelLabel}</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}
