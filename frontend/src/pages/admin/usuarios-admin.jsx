import { useState } from 'react'
import { Link } from 'react-router'
import useAuth from '../../hooks/useAuth'
import useConsulta from '../../hooks/useConsulta'
import {
  eliminarUsuario,
  obtenerUsuarios,
} from '../../services/usuariosService'

// Página administrativa para gestionar usuarios.
function UsuariosAdmin() {
  const { cargando: cargandoSesion, esAdministrador } = useAuth()
  const { datos: usuarios, cargando, error, cargar } = useConsulta(obtenerUsuarios, {
    inicial: [],
    habilitada: !cargandoSesion && esAdministrador,
  })
  const [eliminando, setEliminando] = useState(null)
  const [errorAccion, setErrorAccion] = useState('')

  // Elimina el usuario seleccionado.
  const eliminar = async (id) => {
    if (!esAdministrador || eliminando !== null) return
    if (!window.confirm('¿Deseas eliminar este usuario?')) {
      return
    }

    setErrorAccion('')
    setEliminando(id)
    try {
      await eliminarUsuario(id)
      await cargar()
    } catch (error) {
      setErrorAccion(error?.message || 'No se pudo eliminar el usuario.')
    } finally {
      setEliminando(null)
    }
  }

  if (cargandoSesion) return <p role="status">Cargando sesión...</p>
  if (!esAdministrador) return <p role="alert">Se requiere una cuenta de administrador.</p>

  return (
    <section>
      <h1>Administración de usuarios</h1>

      <Link className="btn" to="/admin/usuarios/nuevo">
        Crear usuario
      </Link>

      {cargando && <p role="status">Cargando usuarios...</p>}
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
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td>
                  {[usuario.nombre, usuario.apellidos]
                    .filter(Boolean)
                    .join(' ') || 'Sin nombre'}
                </td>
                <td>{usuario.correo}</td>
                <td>{({ admin: 'Administrador', cliente: 'Cliente', vendedor: 'Vendedor' })[String(usuario.rol || '').toLowerCase()] || usuario.rol || 'Cliente'}</td>
                <td>{usuario.activo === false ? 'Inactivo' : 'Activo'}</td>
                <td>
                  <Link className="btn" to={`/admin/usuarios/${usuario.id}`}>Editar</Link>{' '}
                  <button
                    type="button"
                    onClick={() => eliminar(usuario.id)}
                    disabled={eliminando !== null}
                  >
                    {eliminando === usuario.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </td>
              </tr>
            ))}

            {usuarios.length === 0 && (
              <tr>
                <td colSpan="5">No hay usuarios registrados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>}
    </section>
  )
}

export default UsuariosAdmin
