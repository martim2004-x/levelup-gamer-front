// confirmacion de compra
import { useLocation } from 'react-router-dom'
import Boleta from '../components/Boleta'
import CompraResultado from '../components/CompraResultado'

export default function CompraExitosa() {
  const { state } = useLocation()
  const orden = state?.orden

  return (
    <section className="my-5">
      <CompraResultado
        exito
        titulo="¡Compra realizada con exito!"
        mensaje="Gracias por tu compra en Level-Up Gamer. Enviaremos tu pedido a la direccion indicada."
      >
        {orden ? (
          <Boleta orden={orden} />
        ) : (
          <p className="text-secondary">
            No encontramos el detalle del pedido, pero tu compra fue registrada correctamente.
          </p>
        )}
      </CompraResultado>
    </section>
  )
}
