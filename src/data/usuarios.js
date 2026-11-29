// src/data/usuarios.js
// usuarios locales + crud + hook
import { useEffect, useSyncExternalStore } from 'react'
import { aRolFrontend, listarUsuarios } from '../services/api'
import { crearColeccion } from './coleccion'

export const USUARIOS_SEMILLA = [
  {
    run: '191234567',
    nombre: 'Bastian',
    apellidos: 'Riquelme Soto',
    correo: 'bastian.riquelme@duoc.cl',
    tipoUsuario: 'Administrador',
    region: 'Region Metropolitana de Santiago',
    comuna: 'Santiago',
    direccion: 'Av. Siempre Viva 742',
  },
  {
    run: '178889990',
    nombre: 'Camila',
    apellidos: 'Fuentes Araya',
    correo: 'camila.fuentes@gmail.com',
    tipoUsuario: 'Vendedor',
    region: 'Region de Valparaiso',
    comuna: 'Viña del Mar',
    direccion: 'Calle Prat 123',
  },
  {
    run: '205556667',
    nombre: 'Matias',
    apellidos: 'Gonzalez Pardo',
    correo: 'matias.gonzalez@profesor.duoc.cl',
    tipoUsuario: 'Cliente',
    region: 'Region del Biobio',
    comuna: 'Concepcion',
    direccion: "O'Higgins 456",
  },
]

export const TIPOS_USUARIO = ['Administrador', 'Vendedor', 'Cliente']

// crud de usuarios
export const usuariosStore = crearColeccion({
  clave: 'usuarios',
  semilla: USUARIOS_SEMILLA,
  claveId: 'run',
})

/** busca por run */
export function buscarUsuarioPorRun(run) {
  return usuariosStore.obtener(run)
}

/** sincroniza con la api */
export async function sincronizarUsuarios() {
  try {
    const remotos = await listarUsuarios()
    if (Array.isArray(remotos) && remotos.length > 0) {
      usuariosStore.reemplazar(
        remotos.map((usuario) => ({ ...usuario, tipoUsuario: aRolFrontend(usuario.tipoUsuario) })),
      )
    }
  } catch {
    // sin token o backend: usa datos locales
  }
}

/** hook de usuarios */
export function useUsuarios() {
  const usuarios = useSyncExternalStore(usuariosStore.suscribir, usuariosStore.snapshot, usuariosStore.snapshot)

  useEffect(() => {
    sincronizarUsuarios()
  }, [])

  return usuarios
}
