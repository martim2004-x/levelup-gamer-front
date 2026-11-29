// prueba de boleta
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Boleta from '../src/components/Boleta'

afterEach(cleanup)

const ordenBackend = {
  numeroOrden: 'LVG-84E4AF65',
  fecha: '27/11/2026, 10:00:00',
  total: 39980,
  unidades: 2,
  origen: 'backend',
  cliente: {
    nombre: 'Bastian Riquelme',
    correo: 'bastian.riquelme@duoc.cl',
    direccion: 'Av. Siempre Viva 742',
    region: 'Región Metropolitana',
    comuna: 'Santiago',
  },
  articulos: [
    { codigo: 'ST001', nombre: 'Servicio Tecnico Premium', cantidad: 2, subtotal: 39980 },
  ],
}

describe('Boleta', () => {
  it('muestra numero, detalle y total de la venta', () => {
    render(<Boleta orden={ordenBackend} />)

    expect(screen.getByTestId('boleta')).toBeTruthy()
    expect(screen.getByText('LVG-84E4AF65')).toBeTruthy()
    expect(screen.getByText('Servicio Tecnico Premium')).toBeTruthy()
    expect(screen.getByTestId('boleta-total').textContent).toContain('39.980')
  })

  it('ofrece imprimir la boleta', () => {
    const imprimir = vi.fn()
    vi.stubGlobal('print', imprimir)
    render(<Boleta orden={ordenBackend} />)

    screen.getByRole('button', { name: /Imprimir boleta/i }).click()
    expect(imprimir).toHaveBeenCalledTimes(1)
    vi.unstubAllGlobals()
  })
})
