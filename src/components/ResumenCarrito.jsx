import { formatearCLP } from '../utils/formato'
import Boton from './Boton'

export default function ResumenCarrito({ total, cantidadUnidades, onPagar, onVaciar, deshabilitado = false }) {
  /** props: total, cantidadUnidades, onPagar, onVaciar, deshabilitado */
  return (
    <aside className="card resumen-carrito" aria-label="Resumen de compra">
      <div className="card-body">
        <h3 className="h5">Resumen</h3>

        <div className="d-flex justify-content-between text-secondary mb-2">
          <span>Unidades</span>
          <span data-testid="unidades-carrito">{cantidadUnidades}</span>
        </div>

        <div className="d-flex justify-content-between resumen-carrito__total">
          <span>Total</span>
          <span data-testid="total-carrito">{formatearCLP(total)}</span>
        </div>

        <Boton bloque className="mt-3" onClick={onPagar} disabled={deshabilitado}>
          Ir a pagar
        </Boton>

        {onVaciar && (
          <Boton bloque variante="secundario" className="mt-2" onClick={onVaciar}>
            Vaciar carrito
          </Boton>
        )}
      </div>
    </aside>
  )
}
