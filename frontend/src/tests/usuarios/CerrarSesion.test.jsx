import { render, screen, fireEvent, act, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { it, expect } from 'vitest'
import { iniciarSesion, obtenerSesion, cerrarSesion } from '../../services/authService'
import { apiRequest } from '../../services/api'
import { agregarAlCarrito, obtenerCarrito } from '../../services/carritoService'
import Navbar from '../../components/common/Navbar'
import { producto, registro, respuestaLogin, usuario } from '../fixtures'
import { mockApi, TOKEN_KEY } from '../fetchResponses'

it('cierra sesión y actualiza todas las instancias de la barra sin borrar el carrito', async () => {
  mockApi(
    { method: 'POST', path: '/auth/login', body: respuestaLogin() },
    { path: '/productos/' + producto.id, body: producto },
  )
  await iniciarSesion(usuario.correo, registro.password)
  await agregarAlCarrito(producto)
  render(<MemoryRouter><Navbar /><Navbar /></MemoryRouter>)
  fireEvent.click(screen.getAllByRole('button', { name: 'Cerrar sesión' })[0])
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).not.toBeInTheDocument())
  expect(obtenerSesion()).toBeNull()
  expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
  expect(obtenerCarrito()).toEqual([{ ...producto, cantidad: 1 }])
})

it('refleja el inicio y cierre de sesión externos al componente', async () => {
  mockApi({ method: 'POST', path: '/auth/login', body: respuestaLogin() })
  render(<MemoryRouter><Navbar /></MemoryRouter>)
  await act(async () => { await iniciarSesion(usuario.correo, registro.password) })
  expect(await screen.findByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
  act(() => cerrarSesion())
  expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).not.toBeInTheDocument()
})

it('un HTTP 401 actualiza las barras y elimina la sesión compartida', async () => {
  mockApi(
    { method: 'POST', path: '/auth/login', body: respuestaLogin() },
    { path: '/auth/me', status: 401, body: { mensaje: 'Sesión expirada.' } },
  )
  await iniciarSesion(usuario.correo, registro.password)
  render(<MemoryRouter><Navbar /><Navbar /></MemoryRouter>)
  await act(async () => { await apiRequest('/auth/me').catch(() => null) })
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).not.toBeInTheDocument())
  expect(obtenerSesion()).toBeNull()
  expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
})
