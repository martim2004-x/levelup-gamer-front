// comprobante de venta
import Boton from './Boton'
import { formatearCLP } from '../utils/formato'

export default function Boleta({ orden }) {
  if (!orden) return null

  const imprimir = () => window.print()

  return (
    <div className="boleta mt-4" data-testid="boleta">
      <div className="boleta__cabecera text-center mb-3">
        <strong className="d-block fs-4">LEVEL-UP GAMER</strong>
        <span className="text-secondary small">BOLETA ELECTRONICA / COMPROBANTE DE VENTA</span>
      </div>

      <div className="row small mb-3">
        <div className="col-12 col-md-6">
          <p className="mb-1">
            <strong>Numero de venta:</strong> {orden.numeroOrden}
          </p>
          <p className="mb-1">
            <strong>Fecha:</strong> {orden.fecha}
          </p>
          <p className="mb-1">
            <strong>Estado:</strong> APROBADA
          </p>
        </div>
        <div className="col-12 col-md-6">
          <p className="mb-1">
            <strong>Cliente:</strong> {orden.cliente?.nombre}
          </p>
          <p className="mb-1">
            <strong>Correo:</strong> {orden.cliente?.correo}
          </p>
          <p className="mb-1">
            <strong>Entrega:</strong> {orden.cliente?.direccion}, {orden.cliente?.comuna},{' '}
            {orden.cliente?.region}
          </p>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-sm table-borderless align-middle">
          <thead className="boleta__thead">
            <tr>
              <th>Producto</th>
              <th className="text-center">Cant.</th>
              <th className="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {(orden.articulos ?? []).map((articulo) => (
              <tr key={articulo.codigo}>
                <td>
                  <span className="d-block small text-secondary">{articulo.codigo}</span>
                  {articulo.nombre}
                </td>
                <td className="text-center">{articulo.cantidad}</td>
                <td className="text-end">{formatearCLP(articulo.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="boleta__total">
              <th colSpan={2}>Total ({orden.unidades ?? 0} unidades)</th>
              <th className="text-end" data-testid="boleta-total">
                {formatearCLP(orden.total)}
              </th>
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="text-center text-secondary small mb-3">
        Gracias por comprar en Level-Up Gamer. Documento generado automaticamente.
      </p>

      <div className="text-center no-imprimir">
        <Boton variante="neutro" onClick={imprimir}>
          Imprimir boleta
        </Boton>
      </div>
    </div>
  )
}
