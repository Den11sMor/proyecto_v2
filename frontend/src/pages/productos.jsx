import { useMemo, useState } from 'react'
import ProductList from '../components/products/ProductList'
import { obtenerProductos } from '../services/productosService'
import useConsulta from '../hooks/useConsulta'

// Compara palabras sin distinguir mayúsculas ni tildes.
const normalizar = (valor) => String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Página principal del catálogo de productos.
function Productos() {
  // Guarda el texto ingresado en el buscador.
  const [busqueda, setBusqueda] = useState('')

  // Consulta todos los productos para buscar también por categoría.
  const { datos: productos, cargando, error, cargar } = useConsulta(obtenerProductos, { inicial: [] })

  // Filtra por nombre o categoría sin modificar la lista original.
  const productosFiltrados = useMemo(() => {
    const texto = normalizar(busqueda.trim())

    if (!texto) {
      return productos
    }

    return productos.filter((producto) => {
      const nombre = normalizar(producto.nombre)
      const categoria = normalizar(producto.categoria)

      return nombre.includes(texto) || categoria.includes(texto)
    })
  }, [busqueda, productos])

  return (
    <main className="pagina-productos">
      <section>
        {/* Título del catálogo. */}
        <h1 className="titulo-pagina">Nuestros productos</h1>

        <p className="productos-descripcion">
          Encuentra las herramientas y los materiales que necesitas
          para tus proyectos.
        </p>

        {/* Buscador del catálogo. */}
        <div className="buscador">
          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre o categoría..."
            aria-label="Buscar productos por nombre o categoría"
          />
        </div>

        {cargando && <p role="status">Cargando productos...</p>}
        {error && (
          <div role="alert">
            <p className="error">{error}</p>
            <button type="button" onClick={cargar}>Reintentar</button>
          </div>
        )}

        {!cargando && !error && (
          <>
            <p className="productos-resultados" aria-live="polite">
              {productosFiltrados.length === 1
                ? 'Se encontró 1 producto'
                : `Se encontraron ${productosFiltrados.length} productos`}
            </p>
            {productos.length === 0
              ? <p role="status">No hay productos disponibles.</p>
              : <ProductList productos={productosFiltrados} />}
          </>
        )}
      </section>
    </main>
  )
}

export default Productos
