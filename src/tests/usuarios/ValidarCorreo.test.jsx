import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { it, expect } from 'vitest'
import Registro from '../../pages/registro'

it.each(['ana@duoc.cl', 'ana@profesor.duoc.cl', 'ANA@GMAIL.COM', 'ana@hotmail.com'])('acepta el correo válido %s en el registro', (correo) => {
  render(<MemoryRouter><Registro /></MemoryRouter>)
  const campo = screen.getByLabelText('Correo', { exact: true })
  fireEvent.change(campo, { target: { value: correo } })
  expect(campo).toHaveAttribute('type', 'email')
  expect(campo.checkValidity()).toBe(true)
})

it.each(['', '@gmail.com', 'ana@@gmail.com', 'ana gmail.com'])('rechaza el correo inválido %s en el registro', (correo) => {
  render(<MemoryRouter><Registro /></MemoryRouter>)
  const campo = screen.getByLabelText('Correo', { exact: true })
  fireEvent.change(campo, { target: { value: correo } })
  expect(campo.checkValidity()).toBe(false)
})
