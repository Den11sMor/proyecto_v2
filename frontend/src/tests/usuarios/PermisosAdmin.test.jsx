import { render, screen, act } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'
import { it, expect } from 'vitest'
import AdminLayout from '../../layouts/AdminLayout/AdminLayout'
import App from '../../App'
import { iniciarSesion, restaurarSesion } from '../../services/authService'
import { registro, respuestaLogin, token, usuario } from '../fixtures'
import { mockApi, diferida, TOKEN_KEY } from '../fetchResponses'

function montar() {
  render(<MemoryRouter initialEntries={['/admin']}><Routes>
    <Route path="/login" element={<h1>Acceso requerido</h1>} />
    <Route path="/admin" element={<AdminLayout />}><Route index element={<h1>Contenido privado</h1>} /></Route>
  </Routes></MemoryRouter>)
}

it('redirige al login cuando no hay sesión', async () => {
  montar()
  expect(await screen.findByText('Acceso requerido')).toBeInTheDocument()
})

it('deniega acceso al rol cliente', async () => {
  mockApi({ method: 'POST', path: '/auth/login', body: respuestaLogin('CLIENTE') })
  await iniciarSesion(usuario.correo, registro.password)
  montar()
  expect(await screen.findByText('Acceso denegado')).toBeInTheDocument()
  expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument()
})

it.each(['ADMIN', 'VENDEDOR'])('permite al personal %s acceder al panel', async (rol) => {
  mockApi({ method: 'POST', path: '/auth/login', body: respuestaLogin(rol) })
  await iniciarSesion(usuario.correo, registro.password)
  montar()
  expect(await screen.findByText('Contenido privado')).toBeInTheDocument()
})

it.each(['/admin/productos', '/admin/productos/nuevo', '/admin/usuarios', '/admin/usuarios/nuevo'])('deniega al vendedor la ruta exclusiva de ADMIN %s', async (ruta) => {
  const { peticiones } = mockApi({ method: 'POST', path: '/auth/login', body: respuestaLogin('VENDEDOR') })
  await iniciarSesion(usuario.correo, registro.password)
  render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>)
  expect(await screen.findByRole('heading', { name: 'Acceso denegado' })).toBeInTheDocument()
  expect(peticiones.every((peticion) => peticion.url.pathname.endsWith('/auth/login'))).toBe(true)
})

it('espera la restauración antes de mostrar contenido privado o redirigir', async () => {
  sessionStorage.setItem(TOKEN_KEY, token)
  const pendiente = diferida()
  mockApi({ path: '/auth/me', handle: async () => { await pendiente.promise; return { body: { ...usuario, rol: 'ADMIN' } } } })
  let restauracion
  act(() => { restauracion = restaurarSesion() })
  montar()
  expect(screen.queryByText('Acceso requerido')).not.toBeInTheDocument()
  expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument()
  await act(async () => { pendiente.resolver(); await restauracion })
  expect(await screen.findByText('Contenido privado')).toBeInTheDocument()
})
