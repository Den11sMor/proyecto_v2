import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  actualizarUsuario,
  crearUsuario,
  obtenerUsuarioPorId,
} from '../../services/usuariosService'
import useAuth from '../../hooks/useAuth'
import useConsulta from '../../hooks/useConsulta'

// Carga los datos de edición antes de montar el formulario.
function UsuarioForm() {
  const { id } = useParams()
  const { cargando: cargandoSesion, esAdministrador } = useAuth()
  const consultarUsuario = useCallback(() => obtenerUsuarioPorId(id), [id])
  const { datos: usuario, cargando, error, cargar } = useConsulta(consultarUsuario, {
    clave: id,
    habilitada: Boolean(id) && !cargandoSesion && esAdministrador,
  })

  if (cargandoSesion) return <p role="status">Cargando sesión...</p>
  if (!esAdministrador) return <p role="alert">Se requiere una cuenta de administrador.</p>
  if (id && (cargando || error || !usuario)) {
    return (
      <section className="formulario-container">
        <h1>Editar usuario</h1>
        {cargando && <p role="status">Cargando usuario...</p>}
        {error && (
          <div role="alert">
            <p className="error">{error}</p>
            <button type="button" onClick={cargar}>Reintentar</button>
          </div>
        )}
        {!cargando && !error && <p role="status">Usuario no encontrado.</p>}
        <Link className="btn" to="/admin/usuarios">Volver a usuarios</Link>
      </section>
    )
  }

  return <FormularioUsuario key={id || 'nuevo'} id={id} usuario={usuario} />
}

// Administra el perfil sin reutilizar contraseñas recibidas del servidor.
function FormularioUsuario({ id, usuario }) {
  const navigate = useNavigate()
  const editando = Boolean(id)
  const [formulario, setFormulario] = useState(() => ({
    nombre: usuario?.nombre ?? '',
    apellidos: usuario?.apellidos ?? '',
    correo: usuario?.correo ?? '',
    rol: String(usuario?.rol || 'cliente').toLowerCase(),
    run: usuario?.run ?? '',
    region: usuario?.region ?? '',
    comuna: usuario?.comuna ?? '',
    direccion: usuario?.direccion ?? '',
    activo: usuario?.activo ?? true,
    password: '',
  }))
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  // Convierte el estado activo a booleano y conserva el resto del texto.
  const actualizarCampo = (event) => {
    const { name, value } = event.target
    setFormulario((anterior) => ({
      ...anterior,
      [name]: name === 'activo' ? value === 'true' : value,
    }))
  }

  // Omite la contraseña vacía al editar y espera la confirmación del servidor.
  const guardar = async (event) => {
    event.preventDefault()
    if (guardando) return
    setError('')

    if (!formulario.nombre.trim() || !formulario.apellidos.trim() || !formulario.correo.trim()) {
      setError('El nombre, los apellidos y el correo son obligatorios.')
      return
    }
    if (!['admin', 'cliente', 'vendedor'].includes(formulario.rol)) {
      setError('Selecciona un rol válido.')
      return
    }
    const tienePassword = formulario.password !== ''
    if ((!editando || tienePassword) && (
      !formulario.password.trim() || formulario.password.length < 8 || formulario.password.length > 72
    )) {
      setError('La contraseña debe tener entre 8 y 72 caracteres.')
      return
    }

    const datos = {
      nombre: formulario.nombre.trim(),
      apellidos: formulario.apellidos.trim(),
      correo: formulario.correo.trim().toLowerCase(),
      rol: formulario.rol,
      run: formulario.run.trim(),
      region: formulario.region.trim(),
      comuna: formulario.comuna.trim(),
      direccion: formulario.direccion.trim(),
      activo: formulario.activo,
      ...(tienePassword ? { password: formulario.password } : {}),
    }

    setGuardando(true)
    try {
      if (editando) {
        await actualizarUsuario(id, datos)
      } else {
        await crearUsuario(datos)
      }
      navigate('/admin/usuarios')
    } catch (err) {
      setError(err?.message || 'No se pudo guardar el usuario.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <section className="formulario-container">
      <h1>{editando ? 'Editar usuario' : 'Crear usuario'}</h1>
      <form onSubmit={guardar} aria-busy={guardando}>
        <label htmlFor="nombre">Nombre</label>
        <input
          id="nombre"
          name="nombre"
          value={formulario.nombre}
          onChange={actualizarCampo}
          maxLength="50"
          autoComplete="given-name"
          disabled={guardando}
          required
        />

        <label htmlFor="apellidos">Apellidos</label>
        <input
          id="apellidos"
          name="apellidos"
          value={formulario.apellidos}
          onChange={actualizarCampo}
          maxLength="100"
          autoComplete="family-name"
          disabled={guardando}
          required
        />

        <label htmlFor="correo">Correo electrónico</label>
        <input
          id="correo"
          name="correo"
          type="email"
          value={formulario.correo}
          onChange={actualizarCampo}
          maxLength="100"
          autoComplete="email"
          disabled={guardando}
          required
        />

        <label htmlFor="rol">Rol</label>
        <select id="rol" name="rol" value={formulario.rol} onChange={actualizarCampo} disabled={guardando}>
          <option value="cliente">Cliente</option>
          <option value="vendedor">Vendedor</option>
          <option value="admin">Administrador</option>
        </select>

        <label htmlFor="run">RUN</label>
        <input id="run" name="run" value={formulario.run} onChange={actualizarCampo} maxLength="12" disabled={guardando} />

        <label htmlFor="region">Región</label>
        <input id="region" name="region" value={formulario.region} onChange={actualizarCampo} maxLength="100" autoComplete="address-level1" disabled={guardando} />

        <label htmlFor="comuna">Comuna</label>
        <input id="comuna" name="comuna" value={formulario.comuna} onChange={actualizarCampo} maxLength="100" autoComplete="address-level2" disabled={guardando} />

        <label htmlFor="direccion">Dirección</label>
        <input id="direccion" name="direccion" value={formulario.direccion} onChange={actualizarCampo} maxLength="300" autoComplete="street-address" disabled={guardando} />

        <label htmlFor="activo">Estado</label>
        <select id="activo" name="activo" value={String(formulario.activo)} onChange={actualizarCampo} disabled={guardando}>
          <option value="true">Activo</option>
          <option value="false">Inactivo</option>
        </select>

        <label htmlFor="password">{editando ? 'Nueva contraseña (opcional)' : 'Contraseña'}</label>
        <input
          id="password"
          name="password"
          type="password"
          value={formulario.password}
          onChange={actualizarCampo}
          minLength="8"
          maxLength="72"
          autoComplete="new-password"
          aria-describedby="ayuda-password"
          required={!editando}
          disabled={guardando}
        />
        <p id="ayuda-password">
          {editando ? 'Déjala vacía para conservar la contraseña actual. ' : ''}
          Entre 8 y 72 caracteres.
        </p>

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar usuario'}
        </button>
        <Link className="btn" to="/admin/usuarios">Cancelar</Link>
      </form>
    </section>
  )
}

export default UsuarioForm
