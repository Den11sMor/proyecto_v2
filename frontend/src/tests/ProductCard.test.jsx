import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { it, expect } from 'vitest'
import ProductCard from '../components/products/ProductCard'
import { obtenerCarrito } from '../services/carritoService'
import { producto } from './fixtures'
import { mockApi } from './fetchResponses'

it('enlaza al detalle y agrega al carrito después de validar el producto por HTTP', async () => {
  const { peticiones } = mockApi({ path: '/productos/' + producto.id, body: producto })
  render(<MemoryRouter><ProductCard producto={producto} /></MemoryRouter>)
  expect(screen.getByRole('link')).toHaveAttribute('href', '/producto/' + producto.id)
  fireEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }))
  await waitFor(() => expect(obtenerCarrito()).toEqual([{ ...producto, cantidad: 1 }]))
  expect(peticiones).toHaveLength(1)
  expect(peticiones[0].metodo).toBe('GET')
})

it('deshabilita agregar si no existe stock sin consultar la API', () => {
  const { fetchMock } = mockApi()
  render(<MemoryRouter><ProductCard producto={{ ...producto, stock: 0 }} /></MemoryRouter>)
  const boton = screen.getByRole('button', { name: /sin stock|agregar al carrito/i })
  expect(boton).toBeDisabled()
  fireEvent.click(boton)
  expect(fetchMock).not.toHaveBeenCalled()
})

it('muestra el error de stock recibido al agregar y conserva el carrito', async () => {
  mockApi({ path: '/productos/' + producto.id, body: { ...producto, stock: 0 } })
  render(<MemoryRouter><ProductCard producto={producto} /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }))
  expect(await screen.findByRole('alert')).toHaveTextContent(/stock/i)
  expect(obtenerCarrito()).toEqual([])
})
