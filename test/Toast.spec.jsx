// pruebas de toast
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Toast from '../src/components/Toast'
import { vi } from 'vitest'

afterEach(cleanup)

describe('Toast', () => {
  it('no renderiza nada cuando visible es false', () => {
    render(<Toast mensaje="Producto agregado" visible={false} />)
    expect(screen.queryByTestId('toast-carrito')).toBeNull()
  })

  it('muestra el mensaje cuando visible es true', () => {
    render(<Toast mensaje="Producto agregado" visible={true} />)
    expect(screen.getByTestId('toast-carrito').textContent).toContain('Producto agregado')
  })

  it('ejecuta onClose al presionar el boton de cierre', () => {
    const alCerrar = vi.fn()
    render(<Toast mensaje="Producto agregado" visible={true} onClose={alCerrar} />)

    fireEvent.click(screen.getByLabelText('Cerrar notificacion'))

    expect(alCerrar).toHaveBeenCalledTimes(1)
  })
})
