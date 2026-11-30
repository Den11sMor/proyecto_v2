import { it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { agregarAlCarrito, actualizarCantidadCarrito, obtenerCarrito } from '../../services/carritoService'
import Carrito from '../../pages/carrito'
import Navbar from '../../components/common/Navbar'
import { producto } from '../fixtures'
import { mockApi } from '../fetchResponses'

it('conecta cantidad, subtotal, contador y eliminación en la interfaz', async () => {
  mockApi({ path: '/productos/' + producto.id, body: producto })
  await agregarAlCarrito(producto)
  render(<MemoryRouter><Navbar /><Carrito /></MemoryRouter>)
  const cantidad = await screen.findByRole('spinbutton', { name: 'Cantidad de ' + producto.nombre })
  await waitFor(() => expect(cantidad).toBeEnabled())
  fireEvent.change(cantidad, { target: { value: '3' } })
  await waitFor(() => expect(obtenerCarrito()[0].cantidad).toBe(3))
  expect(await screen.findByRole('link', { name: 'Carrito, 3 productos' })).toBeInTheDocument()
  expect(screen.getAllByText(/30[.]000/).length).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('button', { name: 'Eliminar ' + producto.nombre }))
  expect(await screen.findByRole('link', { name: 'Carrito, 0 productos' })).toBeInTheDocument()
  expect(screen.getByText('Tu carrito está vacío.')).toBeInTheDocument()
})

it('rechaza cero, negativos y fracciones sin modificar lo guardado', async () => {
  mockApi({ path: '/productos/' + producto.id, body: producto })
  await agregarAlCarrito(producto)
  for (const cantidad of [0, -1, 1.5, NaN]) {
    await expect(actualizarCantidadCarrito(producto.id, cantidad)).rejects.toBeInstanceOf(Error)
  }
  expect(obtenerCarrito()[0].cantidad).toBe(1)
})

it('consulta de nuevo el producto antes de cambiar la cantidad', async () => {
  const { peticiones } = mockApi({ path: '/productos/' + producto.id, body: producto })
  await agregarAlCarrito(producto)
  await actualizarCantidadCarrito(producto.id, 2)
  expect(peticiones).toHaveLength(2)
  expect(peticiones.every((peticion) => peticion.metodo === 'GET')).toBe(true)
  expect(obtenerCarrito()[0].cantidad).toBe(2)
})
