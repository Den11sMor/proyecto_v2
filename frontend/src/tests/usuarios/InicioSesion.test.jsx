import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { it, expect } from 'vitest'
import { iniciarSesion, obtenerSesion, restaurarSesion, cerrarSesion } from '../../services/authService'
import Login from '../../pages/login'
import { registro, respuestaLogin, token, usuario } from '../fixtures'
import { mockApi, comprobarPeticion, TOKEN_KEY } from '../fetchResponses'

it('inicia sesión, normaliza el correo y persiste sin exponer contraseña en la sesión', async () => {
  const { peticiones } = mockApi({ method: 'POST', path: '/auth/login', body: respuestaLogin() })
  await expect(iniciarSesion(' ANA@GMAIL.COM ', registro.password)).resolves.toEqual(usuario)
  comprobarPeticion(peticiones[0], { method: 'POST', path: '/auth/login', body: { correo: usuario.correo, password: registro.password }, bearer: null })
  expect(obtenerSesion()).toEqual(usuario)
  expect(obtenerSesion()).not.toHaveProperty('password')
  expect(sessionStorage.getItem(TOKEN_KEY)).toBe(token)
  expect(localStorage.length).toBe(0)
})

it('muestra error por credenciales incorrectas en el formulario', async () => {
  mockApi({ method: 'POST', path: '/auth/login', status: 401, body: { mensaje: 'Correo o contraseña incorrectos.' } })
  render(<MemoryRouter><Login /></MemoryRouter>)
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: usuario.correo } })
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Incorrecta123!' } })
  fireEvent.submit(screen.getByRole('button', { name: 'Iniciar sesión' }).closest('form'))
  expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.')
  expect(obtenerSesion()).toBeNull()
  expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
})

it('restaura una sesión en memoria mediante GET /auth/me y normaliza el rol', async () => {
  cerrarSesion()
  sessionStorage.setItem(TOKEN_KEY, token)
  const { peticiones } = mockApi({ path: '/auth/me', body: { ...usuario, rol: 'VENDEDOR' } })
  expect(obtenerSesion()).toBeNull()
  await expect(restaurarSesion()).resolves.toEqual({ ...usuario, rol: 'vendedor' })
  expect(obtenerSesion()).toEqual({ ...usuario, rol: 'vendedor' })
  comprobarPeticion(peticiones[0], { path: '/auth/me', bearer: token })
})

it('no consulta /me cuando no hay token', async () => {
  const { fetchMock } = mockApi()
  await expect(restaurarSesion()).resolves.toBeNull()
  expect(fetchMock).not.toHaveBeenCalled()
})

it('descarta el token rechazado por /me sin recuperar sesiones locales', async () => {
  sessionStorage.setItem(TOKEN_KEY, 'token-expirado')
  mockApi({ path: '/auth/me', status: 401, body: { mensaje: 'Token inválido.' } })
  await restaurarSesion().catch(() => null)
  expect(obtenerSesion()).toBeNull()
  expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
})

it.each([
  { usuario: { ...usuario, rol: 'CLIENTE' } },
  { token },
])('rechaza una respuesta de login incompleta: %s', async (body) => {
  mockApi({ method: 'POST', path: '/auth/login', body })
  await expect(iniciarSesion(usuario.correo, registro.password)).rejects.toThrow(/incompleta/i)
  expect(obtenerSesion()).toBeNull()
  expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
})
