// persistencia y bus de eventos
const PREFIJO = 'levelup_'

/** lee un valor guardado */
export function leerClave(clave, porDefecto = null) {
  try {
    const crudo = window.localStorage.getItem(PREFIJO + clave)
    return crudo === null ? porDefecto : JSON.parse(crudo)
  } catch {
    return porDefecto
  }
}

/** guarda un valor */
export function guardarClave(clave, valor) {
  try {
    window.localStorage.setItem(PREFIJO + clave, JSON.stringify(valor))
  } catch {
    /* almacenamiento no disponible (modo privado, etc.) */
  }
}

/** elimina una clave */
export function borrarClave(clave) {
  try {
    window.localStorage.removeItem(PREFIJO + clave)
  } catch {
    /* ignorar */
  }
}

// ---------------------------------------------------------------------------
// bus de eventos
// ---------------------------------------------------------------------------
const oyentes = new Map()

/** suscribe a cambios de una clave */
export function suscribir(clave, callback) {
  if (!oyentes.has(clave)) oyentes.set(clave, new Set())
  oyentes.get(clave).add(callback)
  return () => {
    oyentes.get(clave)?.delete(callback)
  }
}

/** notifica cambios */
export function notificar(clave) {
  oyentes.get(clave)?.forEach((callback) => callback())
}
