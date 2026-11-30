import { it, expect } from 'vitest'
import { eliminarProducto, obtenerProductos } from '../../services/productosService'
import { catalogo, token } from '../fixtures'
import { mockApi, comprobarPeticion, TOKEN_KEY } from '../fetchResponses'

it('elimina únicamente el producto elegido y conserva la eliminación al consultar', async () => {
  sessionStorage.setItem(TOKEN_KEY, token)
  const path = '/productos/' + catalogo[0].id
  const { peticiones } = mockApi(
    { method: 'DELETE', path, status: 204 },
    { path: '/productos', body: [catalogo[1]] },
  )
  await expect(eliminarProducto(catalogo[0].id)).resolves.toBeUndefined()
  comprobarPeticion(peticiones[0], { method: 'DELETE', path, bearer: token })
  expect(peticiones[0].texto).toBeNull()
  await expect(obtenerProductos()).resolves.toEqual([catalogo[1]])
})

it('propaga un DELETE prohibido sin ocultar el error', async () => {
  mockApi({ method: 'DELETE', path: '/productos/ajeno', status: 403, body: { mensaje: 'Acceso denegado.' } })
  await expect(eliminarProducto('ajeno')).rejects.toMatchObject({ status: 403, message: 'Acceso denegado.' })
})
