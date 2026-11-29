import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { borrarClave, guardarClave, leerClave } from '../data/persistencia'
import { borrarToken } from '../services/api'

const SesionContext = createContext(null)
const CLAVE_SESION = 'sesion'

export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(() => leerClave(CLAVE_SESION, null))

  useEffect(() => {
    if (sesion) guardarClave(CLAVE_SESION, sesion)
    else borrarClave(CLAVE_SESION)
  }, [sesion])

  /** inicia sesion */
  const iniciarSesion = useCallback((datos) => setSesion(datos), [])

  /** cierra sesion y borra el token */
  const cerrarSesion = useCallback(() => {
    borrarToken()
    setSesion(null)
  }, [])

  /** actualiza la sesion */
  const actualizarSesion = useCallback(
    (cambios) => setSesion((actual) => ({ ...(actual || {}), ...cambios })),
    [],
  )

  const value = useMemo(
    () => ({
      sesion,
      autenticado: Boolean(sesion),
      iniciarSesion,
      cerrarSesion,
      actualizarSesion,
    }),
    [sesion, iniciarSesion, cerrarSesion, actualizarSesion],
  )

  return <SesionContext.Provider value={value}>{children}</SesionContext.Provider>
}

/** hook de la sesion */
export function useSesion() {
  const contexto = useContext(SesionContext)
  if (!contexto) throw new Error('useSesion debe usarse dentro de <SesionProvider>')
  return contexto
}
