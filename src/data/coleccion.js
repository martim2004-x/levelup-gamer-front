// fabrica de crud persistido
import { guardarClave, leerClave, notificar, suscribir } from './persistencia'

export function crearColeccion({ clave, semilla = [], claveId = 'id' }) {
  let datos = leerClave(clave, null)

  // siembra datos iniciales
  if (!Array.isArray(datos)) {
    datos = semilla.map((item) => ({ ...item }))
    guardarClave(clave, datos)
  }

  function persistir(siguiente) {
    datos = siguiente
    guardarClave(clave, datos)
    notificar(clave)
  }

  /** lee un valor */
  function listar() {
    return datos.map((item) => ({ ...item }))
  }

  /** obtiene por id */
  function obtener(id) {
    const encontrado = datos.find((item) => item[claveId] === id)
    return encontrado ? { ...encontrado } : null
  }

  /** crea un elemento */
  function crear(item) {
    const nuevo = { ...item }
    persistir([...datos, nuevo])
    return { ...nuevo }
  }

  /** actualiza un elemento */
  function actualizar(id, cambios) {
    let actualizado = null
    const siguiente = datos.map((item) => {
      if (item[claveId] !== id) return item
      actualizado = { ...item, ...cambios, [claveId]: id }
      return actualizado
    })
    persistir(siguiente)
    return actualizado ? { ...actualizado } : null
  }

  /** elimina un elemento */
  function eliminar(id) {
    const siguiente = datos.filter((item) => item[claveId] !== id)
    const seElimino = siguiente.length !== datos.length
    persistir(siguiente)
    return seElimino
  }

  /** reemplaza la coleccion */
  function reemplazar(nuevos) {
    if (!Array.isArray(nuevos)) return
    persistir(nuevos.map((item) => ({ ...item })))
  }

  /** referencia interna para useSyncExternalStore */
  function snapshot() {
    return datos
  }

  return {
    listar,
    obtener,
    crear,
    actualizar,
    eliminar,
    reemplazar,
    snapshot,
    suscribir: (cb) => suscribir(clave, cb),
  }
}
