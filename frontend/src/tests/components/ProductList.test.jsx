import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import ProductList from '../../components/products/ProductList'
import { catalogo } from '../fixtures'
import { mockApi } from '../fetchResponses'

describe('ProductList', () => {
  it('muestra los productos recibidos por props sin consultar HTTP', () => {
    const { fetchMock } = mockApi()
    render(<MemoryRouter><ProductList productos={catalogo} /></MemoryRouter>)
    expect(screen.getByText('Martillo')).toBeInTheDocument()
    expect(screen.getByText('Taladro eléctrico')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(catalogo.length)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([[], null, undefined])('muestra un mensaje cuando no existen productos: %s', (productos) => {
    render(<MemoryRouter><ProductList productos={productos} /></MemoryRouter>)
    expect(screen.getByText('No se encontraron productos.')).toBeInTheDocument()
  })
})
