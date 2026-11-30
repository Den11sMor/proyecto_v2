import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  actualizarProducto,
  crearProducto,
  obtenerProductoPorId,
} from '../../services/productosService'
import { formularioValido, validarProducto } from '../../utils/validations'
import useAuth from '../../hooks/useAuth'
import useConsulta from '../../hooks/useConsulta'

const productoInicial = {
  nombre: '',
  categoria: '',
  precio: '',
  stock: '',
  imagen: '/img/productos/martillo_img.jpg',
  descripcion: '',
}

const imagenesDisponibles = [
  '/img/productos/cinta_img.jpg',
  '/img/productos/destornillador_img.jpg',
  '/img/productos/martillo_img.jpg',
  '/img/productos/taladro_img.jpg',
  '/img/productos/tornillos_img.jpg',
]

// Espera el producto antes de inicializar los campos de edición.
function ProductoForm() {
  const { id } = useParams()
  const { cargando: cargandoSesion, esAdministrador } = useAuth()
  const consultarProducto = useCallback(() => obtenerProductoPorId(id), [id])
  const { datos: producto, cargando, error, cargar } = useConsulta(consultarProducto, {
    clave: id,
    habilitada: Boolean(id) && !cargandoSesion && esAdministrador,
  })

  if (cargandoSesion) return <p role="status">Cargando sesión...</p>
  if (!esAdministrador) return <p role="alert">Se requiere una cuenta de administrador.</p>
  if (id && (cargando || error || !producto)) {
    return (
      <section className="formulario-container">
        <h1>Editar producto</h1>
        {cargando && <p role="status">Cargando producto...</p>}
        {error && (
          <div role="alert">
            <p className="error">{error}</p>
            <button type="button" onClick={cargar}>Reintentar</button>
          </div>
        )}
        {!cargando && !error && <p role="status">Producto no encontrado.</p>}
        <Link className="btn" to="/admin/productos">Volver a productos</Link>
      </section>
    )
  }

  return <FormularioProducto key={id || 'nuevo'} id={id} producto={producto} />
}

// Conserva los valores escritos si el servidor rechaza el guardado.
function FormularioProducto({ id, producto }) {
  const navigate = useNavigate()
  const editando = Boolean(id)

  const [formulario, setFormulario] = useState(() => ({
    nombre: producto?.nombre ?? productoInicial.nombre,
    categoria: producto?.categoria ?? productoInicial.categoria,
    precio: producto?.precio ?? productoInicial.precio,
    stock: producto?.stock ?? productoInicial.stock,
    imagen: producto?.imagen || productoInicial.imagen,
    descripcion: producto?.descripcion ?? productoInicial.descripcion,
  }))
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)

  // Actualiza únicamente el campo editado.
  const actualizarCampo = (event) => {
    const { name, value } = event.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  // Envía números y navega solo después de confirmar el guardado.
  const guardar = async (event) => {
    event.preventDefault()
    if (guardando) return
    setErrorGeneral('')

    const nuevosErrores = validarProducto(formulario)
    setErrores(nuevosErrores)

    if (!formularioValido(nuevosErrores)) {
      return
    }

    const datos = {
      nombre: formulario.nombre.trim(),
      categoria: formulario.categoria.trim(),
      precio: Number(formulario.precio),
      stock: Number(formulario.stock),
      imagen: formulario.imagen.trim(),
      descripcion: formulario.descripcion.trim(),
    }
    setGuardando(true)
    try {
      if (editando) {
        await actualizarProducto(id, datos)
      } else {
        await crearProducto(datos)
      }

      navigate('/admin/productos')
    } catch (err) {
      setErrorGeneral(err?.message || 'No se pudo guardar el producto.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <section className="formulario-container">
      <h1>{editando ? 'Editar producto' : 'Crear producto'}</h1>

      <form onSubmit={guardar} aria-busy={guardando}>
        <label htmlFor="nombre">Nombre</label>
        <input
          id="nombre"
          name="nombre"
          value={formulario.nombre}
          onChange={actualizarCampo}
          maxLength="100"
          required
          disabled={guardando}
        />
        {errores.nombre && <p className="error">{errores.nombre}</p>}

        <label htmlFor="categoria">Categoría</label>
        <input
          id="categoria"
          name="categoria"
          value={formulario.categoria}
          onChange={actualizarCampo}
          maxLength="80"
          required
          disabled={guardando}
        />
        {errores.categoria && <p className="error">{errores.categoria}</p>}

        <label htmlFor="precio">Precio</label>
        <input
          id="precio"
          name="precio"
          type="number"
          min="1"
          step="0.01"
          required
          disabled={guardando}
          value={formulario.precio}
          onChange={actualizarCampo}
        />
        {errores.precio && <p className="error">{errores.precio}</p>}

        <label htmlFor="stock">Stock</label>
        <input
          id="stock"
          name="stock"
          type="number"
          min="0"
          step="1"
          required
          disabled={guardando}
          value={formulario.stock}
          onChange={actualizarCampo}
        />
        {errores.stock && <p className="error">{errores.stock}</p>}

        <label htmlFor="imagen">Imagen</label>
        <select
          id="imagen"
          name="imagen"
          disabled={guardando}
          value={formulario.imagen}
          onChange={actualizarCampo}
        >
          {!imagenesDisponibles.includes(formulario.imagen) && (
            <option value={formulario.imagen}>Imagen actual</option>
          )}
          {imagenesDisponibles.map((imagen) => (
            <option key={imagen} value={imagen}>
              {imagen.split('/').pop()}
            </option>
          ))}
        </select>
        {errores.imagen && <p className="error">{errores.imagen}</p>}

        <label htmlFor="descripcion">Descripción</label>
        <textarea
          id="descripcion"
          name="descripcion"
          value={formulario.descripcion}
          onChange={actualizarCampo}
          maxLength="500"
          required
          disabled={guardando}
        />
        {errores.descripcion && (
          <p className="error">{errores.descripcion}</p>
        )}

        {errorGeneral && <p className="error" role="alert">{errorGeneral}</p>}

        <button type="submit" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar producto'}
        </button>

        <Link className="btn" to="/admin/productos">
          Cancelar
        </Link>
      </form>
    </section>
  )
}

export default ProductoForm
