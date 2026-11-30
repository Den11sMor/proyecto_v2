import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { it, expect } from 'vitest'
import Productos from '../../pages/productos'
import { catalogo } from '../fixtures'
import { mockApi } from '../fetchResponses'

it('busca por nombre, categoría sin tildes, sin resultados y limpia el filtro', async () => {
  const { fetchMock } = mockApi({ path: '/productos', body: catalogo })
  render(<MemoryRouter><Productos /></MemoryRouter>)
  await screen.findByText('Martillo')
  const consultas = fetchMock.mock.calls.length
  const buscar = screen.getByRole('searchbox')
  fireEvent.change(buscar, { target: { value: ' MARTILLO ' } })
  expect(screen.getByText('Martillo')).toBeInTheDocument()
  expect(screen.queryByText('Taladro eléctrico')).not.toBeInTheDocument()
  fireEvent.change(buscar, { target: { value: 'electricas' } })
  expect(screen.getByText('Taladro eléctrico')).toBeInTheDocument()
  expect(screen.queryByText('Martillo')).not.toBeInTheDocument()
  fireEvent.change(buscar, { target: { value: 'inexistente' } })
  expect(screen.getByText('No se encontraron productos.')).toBeInTheDocument()
  fireEvent.change(buscar, { target: { value: '' } })
  expect(screen.getAllByRole('article')).toHaveLength(catalogo.length)
  expect(fetchMock).toHaveBeenCalledTimes(consultas)
})

it('no muestra productos antes de resolver la respuesta HTTP', async () => {
  const { diferida } = await import('../fetchResponses')
  const pendiente = diferida()
  mockApi({ path: '/productos', handle: async () => { await pendiente.promise; return { body: catalogo } } })
  render(<MemoryRouter><Productos /></MemoryRouter>)
  expect(screen.queryByRole('article')).not.toBeInTheDocument()
  pendiente.resolver()
  expect(await screen.findByText('Martillo')).toBeInTheDocument()
})
