import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'
import { it, expect } from 'vitest'
import Registro from '../../pages/registro'
import { registro, usuario } from '../fixtures'
import { mockApi } from '../fetchResponses'

function montar() {
  render(<MemoryRouter initialEntries={['/registro']}><Routes>
    <Route path="/registro" element={<Registro />} />
    <Route path="/login" element={<h1>Registro completado</h1>} />
  </Routes></MemoryRouter>)
}

function completar(cambios = {}) {
  const datos = { ...registro, ...cambios }
  for (const [label, campo] of [['RUN', 'run'], ['Nombre', 'nombre'], ['Apellidos', 'apellidos'], ['Correo', 'correo'], ['Contraseña', 'password'], ['Dirección', 'direccion']]) {
    fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value: datos[campo] } })
  }
  fireEvent.change(screen.getByLabelText('Región'), { target: { value: datos.region } })
  fireEvent.change(screen.getByLabelText('Comuna'), { target: { value: datos.comuna } })
}

it('exige los campos de perfil y una contraseña de al menos ocho caracteres', () => {
  montar()
  for (const label of ['RUN', 'Nombre', 'Apellidos', 'Correo', 'Contraseña', 'Región', 'Comuna', 'Dirección']) {
    expect(screen.getByLabelText(label, { exact: true })).toBeRequired()
  }
  expect(screen.getByLabelText('Contraseña')).toHaveAttribute('minlength', '8')
  expect(screen.getByLabelText('Comuna')).toBeDisabled()
})

it('registra por HTTP y redirige únicamente después de confirmar el servidor', async () => {
  const { peticiones } = mockApi({ method: 'POST', path: '/auth/register', status: 201, body: { ...usuario, rol: 'CLIENTE' } })
  montar()
  completar()
  fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }))
  expect(await screen.findByText('Registro completado')).toBeInTheDocument()
  expect(peticiones[0].body).toMatchObject(registro)
})

it.each([
  [409, { message: 'Este correo ya está registrado.' }, /correo ya está registrado/i],
  [400, { message: 'El dígito verificador del RUN no es válido.' }, /RUN/],
])('muestra el error HTTP %s sin abandonar el registro', async (status, body, mensaje) => {
  mockApi({ method: 'POST', path: '/auth/register', status, body })
  montar()
  completar(status === 400 ? { run: '12.345.678-9' } : {})
  fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(mensaje)
  expect(screen.queryByText('Registro completado')).not.toBeInTheDocument()
  expect(screen.getByLabelText('Correo')).toHaveValue(registro.correo)
})
