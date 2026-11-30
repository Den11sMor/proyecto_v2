import { it, expect } from 'vitest'
import { agregarAlCarrito, obtenerCarrito } from '../../services/carritoService'
import { STORAGE_KEYS } from '../../utils/constants'
import { producto } from '../fixtures'
import { mockApi, comprobarPeticion } from '../fetchResponses'

it('agrega, acumula unidades sin duplicar filas y persiste', async () => {
  const path = '/productos/' + producto.id
  const { peticiones } = mockApi({ path, body: producto })
  const obsoleto = { ...producto, nombre: 'Nombre anterior', precio: 1, stock: 100 }
  await agregarAlCarrito(obsoleto, 2)
  await agregarAlCarrito(obsoleto, 1)
  expect(obtenerCarrito()).toEqual([{ ...producto, cantidad: 3 }])
  expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.CART))).toEqual(obtenerCarrito())
  expect(peticiones).toHaveLength(2)
  peticiones.forEach((peticion) => comprobarPeticion(peticion, { path }))
  expect(Object.keys(localStorage)).toEqual([STORAGE_KEYS.CART])
})

it('rechaza productos inexistentes', async () => {
  mockApi({ path: '/productos/ausente', status: 404, body: { mensaje: 'Producto no encontrado.' } })
  await expect(agregarAlCarrito({ id: 'ausente' })).rejects.toMatchObject({ status: 404 })
  expect(obtenerCarrito()).toEqual([])
})

it('conserva el carrito cuando falla la consulta HTTP', async () => {
  mockApi({ path: '/productos/' + producto.id, error: new TypeError('Sin conexión') })
  await expect(agregarAlCarrito(producto)).rejects.toBeInstanceOf(Error)
  expect(obtenerCarrito()).toEqual([])
})
