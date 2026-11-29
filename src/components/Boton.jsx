// boton reutilizable
const VARIANTES = {
  primario: 'btn-marca',
  secundario: 'btn-marca-outline',
  peligro: 'btn-peligro',
  neutro: 'btn-outline-secondary',
}

/** props: children, variante, bloque, onClick */
export default function Boton({
  children,
  variante = 'primario',
  bloque = false,
  type = 'button',
  className = '',
  ...resto
}) {
  const clases = ['btn', VARIANTES[variante] ?? VARIANTES.primario, bloque ? 'w-100' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={clases} {...resto}>
      {children}
    </button>
  )
}
