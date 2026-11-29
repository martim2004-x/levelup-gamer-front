// src/utils/formato.js
// utilidades de formato
/** formato de peso chileno */
export function formatearCLP(valor) {
  const numero = Number(valor)
  const seguro = Number.isNaN(numero) ? 0 : numero
  return seguro.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  })
}

/** precio con descuento */
export function precioConDescuento(producto) {
  const descuento = Number(producto?.descuento) || 0
  const precio = Number(producto?.precio) || 0
  if (descuento <= 0) return precio
  return Math.round(precio * (1 - descuento / 100))
}

/** indica si esta en oferta */
export function estaEnOferta(producto) {
  return (Number(producto?.descuento) || 0) > 0
}

/** quita tildes y baja a minusculas */
export function normalizarTexto(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}
