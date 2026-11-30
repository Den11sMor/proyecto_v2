import { it, expect } from 'vitest'
import { obtenerUsuarios, obtenerUsuarioPorId, crearUsuario, actualizarUsuario, eliminarUsuario, normalizarRol } from '../../services/usuariosService'
import { usuario, registro, token } from '../fixtures'
import { mockApi, comprobarPeticion, TOKEN_KEY } from '../fetchResponses'

it.each([
  ['ADMIN', 'admin'], ['admin', 'admin'], ['CLIENTE', 'cliente'],
  ['cliente', 'cliente'], ['VENDEDOR', 'vendedor'], ['vendedor', 'vendedor'],
])('normaliza el rol %s como %s', (entrada, salida) => {
  expect(normalizarRol(entrada)).toBe(salida)
})

it('consulta usuarios y detalle con roles normalizados y Bearer', async () => {
  sessionStorage.setItem(TOKEN_KEY, token)
  const path = '/usuarios/' + usuario.id
  const { peticiones } = mockApi(
    { path: '/usuarios', body: [{ ...usuario, rol: 'ADMIN' }] },
    { path, body: { ...usuario, rol: 'VENDEDOR' } },
  )
  await expect(obtenerUsuarios()).resolves.toEqual([{ ...usuario, rol: 'admin' }])
  await expect(obtenerUsuarioPorId(usuario.id)).resolves.toEqual({ ...usuario, rol: 'vendedor' })
  comprobarPeticion(peticiones[0], { path: '/usuarios', bearer: token })
  comprobarPeticion(peticiones[1], { path, bearer: token })
})

it('crea, actualiza y elimina usuarios mediante HTTP sin persistencia local', async () => {
  sessionStorage.setItem(TOKEN_KEY, token)
  const path = '/usuarios/' + usuario.id
  const nuevo = { ...usuario, rol: 'VENDEDOR' }
  const { peticiones } = mockApi(
    { method: 'POST', path: '/usuarios', status: 201, body: nuevo },
    { method: 'PATCH', path, body: { ...nuevo, nombre: 'Ana María' } },
    { method: 'DELETE', path, status: 204 },
  )
  await expect(crearUsuario({ ...registro, rol: 'vendedor' })).resolves.toEqual({ ...usuario, rol: 'vendedor' })
  expect(peticiones[0].body).toMatchObject({ correo: usuario.correo, nombre: usuario.nombre, password: registro.password })
  comprobarPeticion(peticiones[0], { method: 'POST', path: '/usuarios', bearer: token })
  await expect(actualizarUsuario(usuario.id, { nombre: 'Ana María' })).resolves.toEqual({ ...usuario, nombre: 'Ana María', rol: 'vendedor' })
  comprobarPeticion(peticiones[1], { method: 'PATCH', path, body: { nombre: 'Ana María' }, bearer: token })
  await expect(eliminarUsuario(usuario.id)).resolves.toBeUndefined()
  comprobarPeticion(peticiones[2], { method: 'DELETE', path, bearer: token })
  expect(localStorage.length).toBe(0)
})

it.each([403, 404, 409])('propaga errores HTTP %s sin modificar usuarios locales', async (status) => {
  mockApi({ method: 'PATCH', path: '/usuarios/' + usuario.id, status, body: { mensaje: 'Operación rechazada.' } })
  await expect(actualizarUsuario(usuario.id, { nombre: 'Otro' })).rejects.toMatchObject({ status, message: 'Operación rechazada.' })
  expect(localStorage.length).toBe(0)
})
