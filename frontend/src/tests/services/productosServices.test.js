import { describe, expect, it } from 'vitest'
import { obtenerProductoPorId, obtenerProductos } from '../../services/productosService'
import { catalogo, producto } from '../fixtures'
import { comprobarPeticion, mockApi } from '../fetchResponses'

describe('productosService', () => {
  it('carga productos desde HTTP sin inicializar semillas locales', async () => {
    const { peticiones } = mockApi({ path: '/productos', body: catalogo })
    await expect(obtenerProductos()).resolves.toEqual(catalogo)
    comprobarPeticion(peticiones[0], { path: '/productos', bearer: null })
    expect(localStorage.length).toBe(0)
  })

  it('envía la búsqueda como parámetro buscar codificado', async () => {
    const buscar = 'taladro eléctrico & broca'
    const { peticiones } = mockApi({ path: (url) => url.pathname.endsWith('/productos') && url.searchParams.get('buscar') === buscar, body: [catalogo[1]] })
    await expect(obtenerProductos(buscar)).resolves.toEqual([catalogo[1]])
    expect(peticiones[0].url.searchParams.get('buscar')).toBe(buscar)
    expect([...peticiones[0].url.searchParams.keys()]).toEqual(['buscar'])
  })

  it('consulta el detalle por id y devuelve el producto del servidor', async () => {
    const path = '/productos/' + producto.id
    const { peticiones } = mockApi({ path, body: producto })
    await expect(obtenerProductoPorId(producto.id)).resolves.toEqual(producto)
    comprobarPeticion(peticiones[0], { path })
  })

  it('propaga 404 al consultar un producto ausente', async () => {
    mockApi({ path: '/productos/ausente', status: 404, body: { mensaje: 'Producto no encontrado.' } })
    await expect(obtenerProductoPorId('ausente')).rejects.toMatchObject({ status: 404 })
  })
})
