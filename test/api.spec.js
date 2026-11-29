// test/api.spec.js
// integracion: login, bearer y jwt
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BASE_URL,
  aRolBackend,
  aRolFrontend,
  borrarToken,
  guardarToken,
  iniciarSesionApi,
  leerToken,
  listarUsuarios,
} from '../src/services/api'

describe('servicio HTTP (src/services/api.js)', () => {
  let fetchMock

  beforeEach(() => {
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('guarda, lee y borra el JWT en localStorage', () => {
    expect(leerToken()).toBe(null)
    guardarToken('abc.def.ghi')
    expect(leerToken()).toBe('abc.def.ghi')
    expect(window.localStorage.getItem('levelup_token')).toBe('"abc.def.ghi"')
    borrarToken()
    expect(leerToken()).toBe(null)
  })

  it('envia correo y contrasena a POST /api/auth/login', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        token: 'jwt-de-prueba',
        tipo: 'ADMINISTRADOR',
        nombre: 'Bastian',
        correo: 'bastian.riquelme@duoc.cl',
      }),
    })

    const datos = await iniciarSesionApi('bastian.riquelme@duoc.cl', 'Admin123!')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, opciones] = fetchMock.mock.calls[0]
    expect(url).toBe(`${BASE_URL}/api/auth/login`)
    expect(opciones.method).toBe('POST')
    expect(opciones.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(opciones.body)).toEqual({
      correo: 'bastian.riquelme@duoc.cl',
      password: 'Admin123!',
    })
    expect(datos.token).toBe('jwt-de-prueba')
    expect(datos.tipoUsuario).toBe('Administrador')
  })

  it('adjunta el token con esquema Bearer en peticiones autenticadas', async () => {
    guardarToken('token-de-admin')
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => [] })

    await listarUsuarios()

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer token-de-admin')
  })

  it('muestra el mensaje de error devuelto por el backend', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ mensaje: 'Credenciales invalidas' }),
    })

    await expect(iniciarSesionApi('malo@duoc.cl', '1234')).rejects.toThrow('Credenciales invalidas')
  })

  it('normaliza los roles entre frontend y backend', () => {
    expect(aRolFrontend('ADMINISTRADOR')).toBe('Administrador')
    expect(aRolFrontend('VENDEDOR')).toBe('Vendedor')
    expect(aRolBackend('Cliente')).toBe('CLIENTE')
  })
})
