import { it, expect } from 'vitest'
import { agregarAlCarrito, actualizarCantidadCarrito, obtenerCarrito } from '../../services/carritoService'
import { producto } from '../fixtures'
import { mockApi } from '../fetchResponses'

it('respeta el stock acumulado y conserva el carrito ante errores', async () => {
  mockApi({ path: '/productos/' + producto.id, body: producto })
  await agregarAlCarrito(producto, 4)
  await expect(agregarAlCarrito(producto, 2)).rejects.toThrow(/stock/i)
  await expect(actualizarCantidadCarrito(producto.id, 6)).rejects.toThrow(/stock/i)
  expect(obtenerCarrito()[0].cantidad).toBe(4)
})

it('consulta el stock actual y rechaza productos agotados o eliminados', async () => {
  mockApi(
    { path: '/productos/' + producto.id, body: { ...producto, stock: 0 }, once: true },
    { path: '/productos/' + producto.id, status: 404, body: { mensaje: 'Producto no encontrado.' } },
  )
  await expect(agregarAlCarrito(producto)).rejects.toThrow(/stock/i)
  await expect(agregarAlCarrito(producto)).rejects.toMatchObject({ status: 404 })
  expect(obtenerCarrito()).toEqual([])
})

it('rechaza cantidades no enteras o no positivas al agregar', async () => {
  mockApi({ path: '/productos/' + producto.id, body: producto })
  for (const cantidad of [0, -1, 1.2, NaN]) {
    await expect(agregarAlCarrito(producto, cantidad)).rejects.toBeInstanceOf(Error)
  }
  expect(obtenerCarrito()).toEqual([])
})

it('conserva la cantidad previa si el stock cae en el servidor', async () => {
  mockApi(
    { path: '/productos/' + producto.id, body: producto, once: true },
    { path: '/productos/' + producto.id, body: { ...producto, stock: 1 } },
  )
  await agregarAlCarrito(producto, 2)
  await expect(actualizarCantidadCarrito(producto.id, 3)).rejects.toThrow(/stock/i)
  expect(obtenerCarrito()[0].cantidad).toBe(2)
})
