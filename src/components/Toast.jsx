/** props: mensaje, visible, onClose */
export default function Toast({ mensaje, visible, onClose }) {
  if (!visible) return null

  return (
    <div className="toast-nivelup visible" role="status" aria-live="polite" data-testid="toast-carrito">
      <span>{mensaje}</span>
      {onClose && (
        <button
          type="button"
          className="toast-nivelup__cerrar"
          onClick={onClose}
          aria-label="Cerrar notificacion"
        >
          ✕
        </button>
      )}
    </div>
  )
}
