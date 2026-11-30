import { it, expect } from 'vitest'
import { actualizarProducto, obtenerProductoPorId } from '../../services/productosService'
import { producto, token } from '../fixtures'
import { mockApi, comprobarPeticion, TOKEN_KEY } from '../fetchResponses'

it('modifica solo los campos enviados y conserva id, imagen, descripción y stock', async () => {
  sessionStorage.setItem(TOKEN_KEY, token)
  const actualizado = { ...producto, precio: 15000 }
  const path = '/productos/' + producto.id
  const { peticiones } = mockApi(
    { method: 'PATCH', path, body: actualizado },
    { path, body: actualizado },
  )
  await expect(actualizarProducto(producto.id, { precio: 15000, imagen: undefined })).resolves.toEqual(actualizado)
  comprobarPeticion(peticiones[0], { method: 'PATCH', path, body: { precio: 15000 }, bearer: token })
  await expect(obtenerProductoPorId(producto.id)).resolves.toEqual(actualizado)
  expect(peticiones).toHaveLength(2)
})

it('rechaza actualizar un id inexistente', async () => {
  mockApi({ method: 'PATCH', path: '/productos/ausente', status: 404, body: { mensaje: 'Producto no encontrado.' } })
  await expect(actualizarProducto('ausente', { precio: 50 })).rejects.toMatchObject({ status: 404, message: 'Producto no encontrado.' })
})
