import { it, expect } from 'vitest'
import { registrarUsuario } from '../../services/authService'
import { registro, usuario } from '../fixtures'
import { mockApi } from '../fetchResponses'

it('registra un cliente sin permitir que el registro público asigne administración', async () => {
  const { peticiones } = mockApi({ method: 'POST', path: '/auth/register', status: 201, body: { ...usuario, rol: 'CLIENTE' } })
  await expect(registrarUsuario({ ...registro, rol: 'admin' })).resolves.toMatchObject({ correo: usuario.correo, rol: 'cliente' })
  expect(peticiones[0].body).toMatchObject({ nombre: registro.nombre, apellidos: registro.apellidos, correo: registro.correo, password: registro.password })
  expect(peticiones[0].body).not.toHaveProperty('rol', 'admin')
  expect(peticiones[0].body).not.toHaveProperty('rol', 'ADMIN')
  expect(peticiones[0].headers.has('Authorization')).toBe(false)
  expect(localStorage.length).toBe(0)
})

it('rechaza correo duplicado normalizado con HTTP 409', async () => {
  const { peticiones } = mockApi({ method: 'POST', path: '/auth/register', status: 409, body: { mensaje: 'Este correo ya está registrado.' } })
  await expect(registrarUsuario({ ...registro, correo: ' ANA@GMAIL.COM ' })).rejects.toMatchObject({ status: 409, message: 'Este correo ya está registrado.' })
  expect(peticiones[0].body.correo).toBe(usuario.correo)
})

it('propaga validación HTTP de registro sin almacenar el usuario', async () => {
  mockApi({ method: 'POST', path: '/auth/register', status: 400, body: { mensaje: 'Datos de registro inválidos.' } })
  await expect(registrarUsuario(registro)).rejects.toMatchObject({ status: 400, message: 'Datos de registro inválidos.' })
  expect(localStorage.length).toBe(0)
})
