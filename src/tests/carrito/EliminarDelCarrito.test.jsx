import { it, expect } from 'vitest'
import { agregarAlCarrito, eliminarDelCarrito, obtenerCarrito, vaciarCarrito, obtenerCantidadCarrito } from '../../services/carritoService'
import { STORAGE_KEYS } from '../../utils/constants'
import { producto } from '../fixtures'
import { mockApi } from '../fetchResponses'

it('elimina un producto sin afectar otro y permite vaciar', async () => {
  const otro = { ...producto, id: '44444444-4444-4444-8444-444444444444', nombre: 'Otro' }
  const { fetchMock } = mockApi(
    { path: '/productos/' + producto.id, body: producto },
    { path: '/productos/' + otro.id, body: otro },
  )
  await agregarAlCarrito(producto)
  await agregarAlCarrito(otro, 2)
  const consultas = fetchMock.mock.calls.length
  eliminarDelCarrito(producto.id)
  expect(obtenerCarrito()).toEqual([{ ...otro, cantidad: 2 }])
  expect(obtenerCantidadCarrito()).toBe(2)
  expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.CART))).toEqual(obtenerCarrito())
  vaciarCarrito()
  expect(obtenerCarrito()).toEqual([])
  expect(fetchMock).toHaveBeenCalledTimes(consultas)
})

it('lee el carrito persistido en la misma clave sin usar HTTP', () => {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([{ ...producto, cantidad: 2 }]))
  const { fetchMock } = mockApi()
  expect(obtenerCarrito()).toEqual([{ ...producto, cantidad: 2 }])
  expect(obtenerCantidadCarrito()).toBe(2)
  expect(fetchMock).not.toHaveBeenCalled()
})
