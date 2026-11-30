import { it, expect, vi } from 'vitest'
import { apiRequest, obtenerToken, guardarToken, borrarToken } from '../../services/api'
import { mockApi, comprobarPeticion, TOKEN_KEY } from '../fetchResponses'
import { producto, token } from '../fixtures'

it('guarda, obtiene y borra el JWT exclusivamente en sessionStorage', () => {
  expect(obtenerToken()).toBeNull()
  guardarToken(token)
  expect(sessionStorage.getItem(TOKEN_KEY)).toBe(token)
  expect(obtenerToken()).toBe(token)
  expect(localStorage.length).toBe(0)
  borrarToken()
  expect(obtenerToken()).toBeNull()
})

it('aplica la URL por defecto si VITE_API_URL no está definida', async () => {
  vi.stubEnv('VITE_API_URL', undefined)
  vi.resetModules()
  const { apiRequest: peticionNueva } = await import('../../services/api')
  const { peticiones } = mockApi({ path: '/productos', body: [] })
  await peticionNueva('/productos')
  expect(peticiones[0].url.href).toBe('http://localhost:8088/api/v1/productos')
})

it('respeta VITE_API_URL al resolver las rutas', async () => {
  vi.stubEnv('VITE_API_URL', 'http://api-pruebas.test:9090/api/v1')
  vi.resetModules()
  const { apiRequest: peticionNueva } = await import('../../services/api')
  const { peticiones } = mockApi({ path: '/productos', body: [] })
  await peticionNueva('/productos')
  expect(peticiones[0].url.href).toBe('http://api-pruebas.test:9090/api/v1/productos')
})

it('serializa body, envía Bearer y conserva headers adicionales', async () => {
  guardarToken(token)
  const datos = { nombre: 'Martillo', precio: 10000 }
  const { peticiones } = mockApi({ method: 'POST', path: '/productos', status: 201, body: producto })
  await expect(apiRequest('/productos', { method: 'POST', body: datos, headers: { 'X-Prueba': 'contrato' } })).resolves.toEqual(producto)
  comprobarPeticion(peticiones[0], { method: 'POST', path: '/productos', body: datos, bearer: token })
  expect(peticiones[0].headers.get('X-Prueba')).toBe('contrato')
})

it('omite Bearer cuando auth es false aunque exista token', async () => {
  guardarToken(token)
  const { peticiones } = mockApi({ method: 'POST', path: '/auth/login', body: { token } })
  await apiRequest('/auth/login', { method: 'POST', body: { correo: 'ana@gmail.com', password: 'Clave123!' }, auth: false })
  expect(peticiones[0].headers.has('Authorization')).toBe(false)
})

it('resuelve DELETE 204 sin intentar interpretar JSON vacío', async () => {
  mockApi({ method: 'DELETE', path: '/productos/1', status: 204 })
  await expect(apiRequest('/productos/1', { method: 'DELETE' })).resolves.toBeUndefined()
})

it.each(['mensaje', 'message'])('conserva status y texto de ApiError desde %s', async (campo) => {
  mockApi({ path: '/productos', status: 409, body: { [campo]: 'No hay stock disponible.' } })
  const error = await apiRequest('/productos').catch((fallo) => fallo)
  expect(error).toBeInstanceOf(Error)
  expect(error.constructor.name).toBe('ApiError')
  expect(error).toMatchObject({ status: 409, message: 'No hay stock disponible.' })
})

it('limpia el token y emite ferreteria:sesion-expirada ante 401', async () => {
  guardarToken(token)
  const evento = vi.fn()
  window.addEventListener('ferreteria:sesion-expirada', evento)
  mockApi({ path: '/auth/me', status: 401, body: { mensaje: 'Sesión expirada.' } })
  try {
    await expect(apiRequest('/auth/me')).rejects.toMatchObject({ status: 401, message: 'Sesión expirada.' })
    expect(obtenerToken()).toBeNull()
    expect(evento).toHaveBeenCalledTimes(1)
  } finally {
    window.removeEventListener('ferreteria:sesion-expirada', evento)
  }
})

it('mantiene el token en 403 y propaga fallos de red', async () => {
  guardarToken(token)
  mockApi(
    { path: '/usuarios', status: 403, body: { mensaje: 'Acceso denegado.' } },
    { path: '/productos', error: new TypeError('Failed to fetch') },
  )
  await expect(apiRequest('/usuarios')).rejects.toMatchObject({ status: 403 })
  expect(obtenerToken()).toBe(token)
  await expect(apiRequest('/productos')).rejects.toBeInstanceOf(Error)
})

it('convierte una respuesta HTTP sin JSON en un error comprensible', async () => {
  mockApi({ path: '/productos', status: 502, raw: '<html>Bad gateway</html>' })
  const error = await apiRequest('/productos').catch((fallo) => fallo)
  expect(error).toMatchObject({ status: 502 })
  expect(error.message).toEqual(expect.any(String))
  expect(error.message.length).toBeGreaterThan(0)
})

it.each([
  ['message', 'errors'],
  ['mensaje', 'errores'],
])('concatena %s con los detalles de %s y conserva el mapa de validación', async (campo, detalles) => {
  const errores = { correo: 'El correo no es válido.', password: 'Debe tener ocho caracteres.' }
  mockApi({ method: 'POST', path: '/auth/register', status: 400, body: { [campo]: 'Datos inválidos.', [detalles]: errores } })
  const error = await apiRequest('/auth/register', { method: 'POST', auth: false, body: {} }).catch((fallo) => fallo)
  expect(error).toMatchObject({ status: 400, errores })
  expect(error.message).toContain('Datos inválidos.')
  expect(error.message).toContain(errores.correo)
  expect(error.message).toContain(errores.password)
})
