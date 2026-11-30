import { useState } from 'react'
import { Link } from 'react-router'
import useAuth from '../../hooks/useAuth'
import useConsulta from '../../hooks/useConsulta'
import {
  eliminarProducto,
  obtenerProductos,
} from '../../services/productosService'

// Presenta los importes del catálogo en pesos chilenos.
const formatoPrecio = (valor) =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0)

// Espera las operaciones del servidor antes de actualizar la tabla.
function ProductosAdmin() {
  const { cargando: cargandoSesion, esAdministrador } = useAuth()
  const { datos: productos, cargando, error, cargar } = useConsulta(obtenerProductos, {
    inicial: [],
    habilitada: !cargandoSesion && esAdministrador,
  })
  const [eliminando, setEliminando] = useState(null)
  const [errorAccion, setErrorAccion] = useState('')

  // DELETE no devuelve una lista; se vuelve a consultar tras confirmarlo.
  const eliminar = async (id) => {
    if (!esAdministrador || eliminando !== null) return
    const confirmar = window.confirm('¿Deseas eliminar este producto?')

    if (!confirmar) {
      return
    }

    setErrorAccion('')
    setEliminando(id)
    try {
      await eliminarProducto(id)
      await cargar()
    } catch (error) {
      setErrorAccion(error?.message || 'No se pudo eliminar el producto.')
    } finally {
      setEliminando(null)
    }
  }

  if (cargandoSesion) return <p role="status">Cargando sesión...</p>
  if (!esAdministrador) return <p role="alert">Se requiere una cuenta de administrador.</p>

  return (
    <>
      <h1>Administración de productos</h1>

      <div className="admin-actions">
        <Link className="btn" to="/admin/productos/nuevo">
          Crear producto
        </Link>
      </div>

      {cargando && <p role="status">Cargando productos...</p>}
      {error && (
        <div role="alert">
          <p className="error">{error}</p>
          <button type="button" onClick={cargar} disabled={eliminando !== null}>Reintentar</button>
        </div>
      )}
      {errorAccion && <p className="error" role="alert">{errorAccion}</p>}

      {!cargando && !error && <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {productos.map((producto) => (
              <tr key={producto.id}>
                <td>{producto.nombre}</td>
                <td>{producto.categoria}</td>
                <td>{formatoPrecio(producto.precio)}</td>
                <td>{producto.stock}</td>
                <td>
                  <Link className="btn" to={`/admin/productos/${producto.id}`}>
                    Editar
                  </Link>{' '}
                  <button type="button" onClick={() => eliminar(producto.id)} disabled={eliminando !== null}>
                    {eliminando === producto.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </td>
              </tr>
            ))}
            {productos.length === 0 && (
              <tr><td colSpan="5">No hay productos registrados.</td></tr>
            )}
          </tbody>
        </table>
      </div>}
    </>
  )
}

export default ProductosAdmin
