import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import Productos from '../../pages/productos'
import { catalogo } from '../fixtures'
import { mockApi } from '../fetchResponses'

describe('Productos', () => {
  it('muestra el catálogo de productos', async () => {
    mockApi({ path: '/productos', body: catalogo })
    render(<MemoryRouter><Productos /></MemoryRouter>)
    expect(screen.getByText('Nuestros productos')).toBeInTheDocument()
    expect(await screen.findByText('Martillo')).toBeInTheDocument()
    expect(await screen.findByText('Taladro eléctrico')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(catalogo.length)
  })

  it('permite filtrar los productos por nombre', async () => {
    mockApi({ path: '/productos', body: catalogo })
    render(<MemoryRouter><Productos /></MemoryRouter>)
    await screen.findByText('Martillo')
    fireEvent.change(screen.getByLabelText('Buscar productos por nombre o categoría'), { target: { value: 'Taladro' } })
    expect(await screen.findByText('Taladro eléctrico')).toBeInTheDocument()
    expect(screen.queryByText('Martillo')).not.toBeInTheDocument()
  })

  it('muestra un error HTTP en lugar de un catálogo vacío engañoso', async () => {
    mockApi({ path: '/productos', status: 503, body: { mensaje: 'Catálogo temporalmente no disponible.' } })
    render(<MemoryRouter><Productos /></MemoryRouter>)
    expect(await screen.findByRole('alert')).toHaveTextContent('Catálogo temporalmente no disponible.')
  })

  it('admite un catálogo vacío devuelto por la API', async () => {
    mockApi({ path: '/productos', body: [] })
    render(<MemoryRouter><Productos /></MemoryRouter>)
    expect(await screen.findByText('No hay productos disponibles.')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })
})
