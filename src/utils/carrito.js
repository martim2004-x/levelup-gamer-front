// src/utils/carrito.js
// logica del carrito
import { precioConDescuento } from './formato'

/** agrega producto */
export function agregarItem(items, codigo, cantidad = 1) {
  const existe = items.find((item) => item.codigo === codigo)
  if (existe) {
    return items.map((item) => (item.codigo === codigo ? { ...item, cantidad: item.cantidad + cantidad } : item))
  }
  return [...items, { codigo, cantidad }]
}

/** fija cantidad */
export function actualizarItem(items, codigo, cantidad) {
  if (cantidad <= 0) return items.filter((item) => item.codigo !== codigo)
  return items.map((item) => (item.codigo === codigo ? { ...item, cantidad } : item))
}

/** elimina producto */
export function quitarItem(items, codigo) {
  return items.filter((item) => item.codigo !== codigo)
}

/** cuenta unidades */
export function contarUnidades(items = []) {
  return items.reduce((total, item) => total + item.cantidad, 0)
}

/** calcula total */
export function calcularTotal(items = [], productos = []) {
  return items.reduce((total, item) => {
    const producto = productos.find((p) => p.codigo === item.codigo)
    return producto ? total + precioConDescuento(producto) * item.cantidad : total
  }, 0)
}
