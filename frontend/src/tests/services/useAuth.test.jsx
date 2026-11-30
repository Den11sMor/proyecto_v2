import { act, renderHook, waitFor } from '@testing-library/react'
import { it, expect } from 'vitest'
import useAuth from '../../hooks/useAuth'
import { iniciarSesion, restaurarSesion } from '../../services/authService'
import { mockApi, diferida, TOKEN_KEY } from '../fetchResponses'
import { registro, respuestaLogin, token, usuario } from '../fixtures'

it.each([
  ['ADMIN', true, true], ['VENDEDOR', false, true], ['CLIENTE', false, false],
])('comparte el usuario %s y sus permisos entre consumidores', async (rol, esAdministrador, esPersonal) => {
  mockApi({ method: 'POST', path: '/auth/login', body: respuestaLogin(rol) })
  const primero = renderHook(() => useAuth())
  const segundo = renderHook(() => useAuth())
  await act(async () => { await iniciarSesion(usuario.correo, registro.password) })
  for (const hook of [primero, segundo]) {
    expect(hook.result.current).toMatchObject({ cargando: false, autenticado: true, esAdministrador, esPersonal, usuario: { ...usuario, rol: rol.toLowerCase() } })
  }
  act(() => primero.result.current.cerrarSesion())
  expect(segundo.result.current).toMatchObject({ cargando: false, usuario: null, autenticado: false, esAdministrador: false, esPersonal: false })
})

it('mantiene cargando hasta terminar /me sin repetir consultas al montar consumidores', async () => {
  sessionStorage.setItem(TOKEN_KEY, token)
  const pendiente = diferida()
  const { fetchMock } = mockApi({ path: '/auth/me', handle: async () => { await pendiente.promise; return { body: { ...usuario, rol: 'CLIENTE' } } } })
  let restauracion
  act(() => { restauracion = restaurarSesion() })
  const primero = renderHook(() => useAuth())
  const segundo = renderHook(() => useAuth())
  expect(primero.result.current.cargando).toBe(true)
  expect(segundo.result.current.cargando).toBe(true)
  await act(async () => { pendiente.resolver(); await restauracion })
  await waitFor(() => expect(primero.result.current.cargando).toBe(false))
  primero.rerender()
  segundo.rerender()
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

it('cerrar sesión durante /me impide que una respuesta tardía reactive el usuario', async () => {
  sessionStorage.setItem(TOKEN_KEY, token)
  const pendiente = diferida()
  mockApi({ path: '/auth/me', handle: async () => { await pendiente.promise; return { body: { ...usuario, rol: 'ADMIN' } } } })
  let restauracion
  act(() => { restauracion = restaurarSesion() })
  const hook = renderHook(() => useAuth())
  act(() => hook.result.current.cerrarSesion())
  await act(async () => { pendiente.resolver(); await restauracion })
  expect(hook.result.current.usuario).toBeNull()
  expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
})
