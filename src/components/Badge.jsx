// etiqueta reutilizable
const VARIANTES = {
  info: 'text-bg-primary',
  oferta: 'text-bg-info',
  alerta: 'text-bg-danger',
  exito: 'text-bg-success',
  neutro: 'text-bg-secondary',
  advertencia: 'text-bg-warning',
}

/** props: children, variante */
export default function Badge({ children, variante = 'info', className = '' }) {
  const clases = ['badge rounded-pill', VARIANTES[variante] ?? VARIANTES.info, className]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={clases} data-variante={variante}>
      {children}
    </span>
  )
}
