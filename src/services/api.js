// src/services/api.js
// conexion http con fetch
// url configurable con vite_api_url
import { borrarClave, guardarClave, leerClave } from '../data/persistencia'

const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080').replace(/\/$/, '')
const CLAVE_TOKEN = 'token'

/** roles backend -> frontend */
const ROLES_FRONTEND = {
  ADMINISTRADOR: 'Administrador',
  VENDEDOR: 'Vendedor',
  CLIENTE: 'Cliente',
}

/** roles frontend -> backend */
const ROLES_BACKEND = {
  Administrador: 'ADMINISTRADOR',
  Vendedor: 'VENDEDOR',
  Cliente: 'CLIENTE',
}

export function aRolFrontend(rol) {
  return ROLES_FRONTEND[rol] ?? rol
}

export function aRolBackend(rol) {
  return ROLES_BACKEND[rol] ?? 'CLIENTE'
}

/** jwt en localStorage */
export function leerToken() {
  return leerClave(CLAVE_TOKEN, null)
}

export function guardarToken(token) {
  guardarClave(CLAVE_TOKEN, token)
}

export function borrarToken() {
  borrarClave(CLAVE_TOKEN)
}

async function peticion(ruta, { metodo = 'GET', cuerpo, autenticado = false } = {}) {
  const cabeceras = { 'Content-Type': 'application/json' }
  if (autenticado) {
    const token = leerToken()
    if (token) cabeceras.Authorization = `Bearer ${token}`
  }

  let respuesta
  try {
    respuesta = await fetch(`${BASE_URL}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    })
  } catch {
    throw new Error('No se pudo conectar con el backend (http://localhost:8080).')
  }

  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status} en ${ruta}`
    try {
      const cuerpoError = await respuesta.json()
      mensaje = cuerpoError.mensaje ?? cuerpoError.message ?? cuerpoError.error?.message ?? mensaje
    } catch {
      // sin cuerpo json
    }
    throw new Error(mensaje)
  }

  if (respuesta.status === 204) return null
  return respuesta.json()
}

// ---------------------------------------------------------------------------
// autenticacion
// ---------------------------------------------------------------------------

/** envia login y devuelve el jwt */
export async function iniciarSesionApi(correo, password) {
  const datos = await peticion('/api/auth/login', { metodo: 'POST', cuerpo: { correo, password } })
  return { ...datos, tipoUsuario: aRolFrontend(datos.tipo) }
}

export function registrarApi(datos) {
  return peticion('/api/auth/registro', { metodo: 'POST', cuerpo: datos })
}

export function usuarioActualApi() {
  return peticion('/api/auth/me', { autenticado: true })
}

// ---------------------------------------------------------------------------
// productos
// ---------------------------------------------------------------------------

export function listarProductos() {
  return peticion('/api/productos')
}

export function listarCategoriasApi() {
  return peticion('/api/categorias')
}

export function crearCategoria(categoria) {
  return peticion('/api/categorias', { metodo: 'POST', cuerpo: categoria, autenticado: true })
}

export function crearProducto(producto) {
  return peticion('/api/productos', { metodo: 'POST', cuerpo: producto, autenticado: true })
}

export function actualizarProducto(codigo, cambios) {
  return peticion(`/api/productos/${encodeURIComponent(codigo)}`, {
    metodo: 'PUT',
    cuerpo: cambios,
    autenticado: true,
  })
}

export function eliminarProducto(codigo) {
  return peticion(`/api/productos/${encodeURIComponent(codigo)}`, { metodo: 'DELETE', autenticado: true })
}

// ---------------------------------------------------------------------------
// usuarios (solo admin)
// ---------------------------------------------------------------------------

export function listarUsuarios() {
  return peticion('/api/usuarios', { autenticado: true })
}

export function crearUsuario(usuario) {
  return peticion('/api/usuarios', {
    metodo: 'POST',
    cuerpo: { ...usuario, tipoUsuario: aRolBackend(usuario.tipoUsuario) },
    autenticado: true,
  })
}

export function actualizarUsuario(run, cambios) {
  return peticion(`/api/usuarios/${encodeURIComponent(run)}`, {
    metodo: 'PUT',
    cuerpo: { ...cambios, tipoUsuario: aRolBackend(cambios.tipoUsuario) },
    autenticado: true,
  })
}

export function eliminarUsuario(run) {
  return peticion(`/api/usuarios/${encodeURIComponent(run)}`, { metodo: 'DELETE', autenticado: true })
}

// ---------------------------------------------------------------------------
// carrito y ventas
// ---------------------------------------------------------------------------

export function obtenerCarrito() {
  return peticion('/api/carrito', { autenticado: true })
}

export function vaciarCarritoApi() {
  return peticion('/api/carrito', { metodo: 'DELETE', autenticado: true })
}

export function agregarItemApi(codigo, cantidad) {
  return peticion('/api/carrito/items', {
    metodo: 'POST',
    cuerpo: { codigo, cantidad },
    autenticado: true,
  })
}

export function confirmarCompraApi() {
  return peticion('/api/ventas', { metodo: 'POST', autenticado: true })
}

export function misComprasApi() {
  return peticion('/api/ventas/mias', { autenticado: true })
}

export { BASE_URL }
