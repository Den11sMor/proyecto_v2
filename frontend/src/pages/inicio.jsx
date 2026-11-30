import { Link } from 'react-router'
import { obtenerProductos } from '../services/productosService'
import useConsulta from '../hooks/useConsulta'

// Sustituye imágenes ausentes sin repetir una alternativa que también falla.
function usarImagenAlternativa(event) {
  const imagen = event.currentTarget
  if (imagen.getAttribute('src') !== '/img/productos/martillo_img.jpg') {
    imagen.src = '/img/productos/martillo_img.jpg'
  }
}

// Presenta la portada y espera el catálogo antes de elegir los destacados.
function Inicio() {
  const { datos: productos, cargando, error, cargar } = useConsulta(obtenerProductos, { inicial: [] })
  const destacados = productos.slice(0, 5)
  return (
    <main className="pagina-inicio">
      {/* Presentación principal de la ferretería. */}
      <section className="hero">
        <h1>Ferretería Los Maestros</h1>

        <p>Herramientas y productos para tus proyectos.</p>

        <Link className="btn" to="/productos">
          Ver productos
        </Link>
      </section>

      {/* Productos destacados de la tienda. */}
      <section className="productos-destacados">
        <h2 className="titulo-pagina">Productos destacados</h2>

        {cargando && <p role="status">Cargando productos destacados...</p>}
        {error && (
          <div role="alert">
            <p className="error">{error}</p>
            <button type="button" onClick={cargar}>Reintentar</button>
          </div>
        )}
        {!cargando && !error && destacados.length === 0 && (
          <p role="status">No hay productos destacados disponibles.</p>
        )}

        {!cargando && !error && destacados.length > 0 && <div className="productos-grid">
          {destacados.map((producto) => (
            <article className="producto-card" key={producto.id}>
              <img
                src={producto.imagen || '/img/productos/martillo_img.jpg'}
                onError={usarImagenAlternativa}
                alt={producto.nombre}
                loading="lazy"
              />

              <h3>{producto.nombre}</h3>

              <p className="precio">
                {Number(producto.precio || 0).toLocaleString('es-CL', {
                  style: 'currency',
                  currency: 'CLP',
                  maximumFractionDigits: 0,
                })}
              </p>

              <Link to={`/producto/${producto.id}`}>
                Ver detalle
              </Link>
            </article>
          ))}
        </div>}
      </section>
    </main>
  )
}

export default Inicio
