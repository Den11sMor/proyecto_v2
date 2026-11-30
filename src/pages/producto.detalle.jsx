import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { obtenerProductoPorId } from '../services/productosService'
import { agregarAlCarrito } from '../services/carritoService'
import useConsulta from '../hooks/useConsulta'

// Formatea los precios en pesos chilenos.
const formatoCLP = (precio) =>
  Number(precio || 0).toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  })

// Reinicia la cantidad y los avisos al visitar otro producto.
function DetalleProducto() {
  const { id } = useParams()
  return <ContenidoDetalle key={id} id={id} />
}

// Carga el producto y permite agregarlo tras comprobar la respuesta del servicio.
function ContenidoDetalle({ id }) {
  const consultarProducto = useCallback(() => obtenerProductoPorId(id), [id])
  const { datos: producto, cargando, error, cargar } = useConsulta(consultarProducto, { clave: id })

  const [cantidad, setCantidad] = useState(1)
  const [mensaje, setMensaje] = useState('')
  const [errorCarrito, setErrorCarrito] = useState('')
  const [agregando, setAgregando] = useState(false)

  // Revisa la cantidad del formulario; el servicio comprueba además las unidades ya agregadas.
  const manejarAgregar = async () => {
    if (!producto || agregando) return
    setMensaje('')
    setErrorCarrito('')

    const stock = Number(producto.stock) || 0

    if (cantidad < 1 || !Number.isInteger(cantidad)) {
      setErrorCarrito('Ingresa una cantidad válida.')
      return
    }

    if (cantidad > stock) {
      setErrorCarrito('No hay suficiente stock disponible.')
      return
    }

    setAgregando(true)
    try {
      // El servicio verifica el stock real y las unidades que ya tiene el carrito.
      await agregarAlCarrito(producto, cantidad)
      setMensaje('Producto agregado al carrito.')
    } catch (error) {
      setErrorCarrito(error?.message || 'No se pudo agregar el producto al carrito.')
    } finally {
      setAgregando(false)
    }
  }

  if (cargando || error || !producto) {
    return (
      <main className="pagina-detalle">
        <section className="formulario-container">
          <h1>Detalle del producto</h1>
          {cargando && <p role="status">Cargando producto...</p>}
          {error && (
            <div role="alert">
              <p className="error">{error}</p>
              <button type="button" onClick={cargar}>Reintentar</button>
            </div>
          )}
          {!cargando && !error && <p role="status">Producto no encontrado.</p>}

          <Link className="btn" to="/productos">
            Volver a productos
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="pagina-detalle">
      <section className="detalle-producto">
        <img
          src={producto.imagen || '/img/productos/martillo_img.jpg'}
          onError={(event) => {
            if (event.currentTarget.getAttribute('src') !== '/img/productos/martillo_img.jpg') {
              event.currentTarget.src = '/img/productos/martillo_img.jpg'
            }
          }}
          alt={producto.nombre}
        />

        <div>
          <h1>{producto.nombre}</h1>

          <p>{producto.descripcion}</p>

          <p className="precio">
            {formatoCLP(producto.precio)}
          </p>

          <p>
            {Number(producto.stock) > 0
              ? `Stock disponible: ${producto.stock} unidades`
              : 'Producto sin stock'}
          </p>

          <label htmlFor="cantidad">Cantidad</label>

          <input
            id="cantidad"
            type="number"
            min="1"
            max={Number(producto.stock) || 1}
            value={cantidad}
            disabled={agregando}
            onChange={(event) => {
              setCantidad(Number(event.target.value))
              setMensaje('')
              setErrorCarrito('')
            }}
          />

          <div className="producto-botones">
            <button
              type="button"
              onClick={manejarAgregar}
              disabled={agregando || !(Number(producto.stock) > 0)}
              aria-busy={agregando}
            >
              {agregando ? 'Agregando...' : 'Agregar al carrito'}
            </button>

            <Link className="btn" to="/productos">
              Volver a productos
            </Link>
          </div>

          {errorCarrito && <p className="error" role="alert">{errorCarrito}</p>}
          {mensaje && (
            <p role="status" aria-live="polite">
              {mensaje}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}

export default DetalleProducto
