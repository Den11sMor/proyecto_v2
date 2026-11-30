import { it, expect } from 'vitest'
import { calcularImportes, agregarAlCarrito, obtenerSubtotalCarrito } from '../../services/carritoService'
import { producto } from '../fixtures'
import { mockApi } from '../fetchResponses'

it('calcula cantidades y desglosa IVA incluido sin cobrarlo dos veces', async () => {
  const a = { ...producto, precio: 1190 }
  const b = { ...producto, id: '44444444-4444-4444-8444-444444444444', precio: 2380 }
  mockApi(
    { path: '/productos/' + a.id, body: a },
    { path: '/productos/' + b.id, body: b },
  )
  await agregarAlCarrito(a, 2)
  await agregarAlCarrito(b)
  expect(calcularImportes()).toEqual({ subtotal: 4760, neto: 4000, iva: 760, total: 4760 })
  expect(obtenerSubtotalCarrito()).toBe(4760)
})

it('retorna ceros para un carrito vacío', () => {
  expect(calcularImportes()).toEqual({ subtotal: 0, neto: 0, iva: 0, total: 0 })
})

it('calcula sobre una lista explícita sin consultar HTTP', () => {
  const { fetchMock } = mockApi()
  expect(calcularImportes([{ ...producto, precio: 1190, cantidad: 3 }])).toEqual({ subtotal: 3570, neto: 3000, iva: 570, total: 3570 })
  expect(fetchMock).not.toHaveBeenCalled()
})
