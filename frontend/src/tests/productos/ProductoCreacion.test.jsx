import { describe, it, expect } from 'vitest'
import { crearProducto } from '../../services/productosService'
import { producto, token } from '../fixtures'
import { mockApi, comprobarPeticion, TOKEN_KEY } from '../fetchResponses'

describe('Creación de productos', () => {
  it('recibe el id y los valores numéricos del servidor con POST 201', async () => {
    sessionStorage.setItem(TOKEN_KEY, token)
    const datos = { ...producto }
    delete datos.id
    const { peticiones } = mockApi({ method: 'POST', path: '/productos', status: 201, body: producto })
    await expect(crearProducto(datos)).resolves.toEqual(producto)
    comprobarPeticion(peticiones[0], { method: 'POST', path: '/productos', body: datos, bearer: token })
    expect(localStorage.length).toBe(0)
  })

  it('propaga la validación HTTP sin crear productos locales', async () => {
    mockApi({ method: 'POST', path: '/productos', status: 400, body: { mensaje: 'El stock debe ser entero.' } })
    await expect(crearProducto({ ...producto, stock: 1.5 })).rejects.toMatchObject({ status: 400, message: 'El stock debe ser entero.' })
    expect(localStorage.length).toBe(0)
  })
})
