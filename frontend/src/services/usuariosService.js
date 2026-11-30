import { apiRequest } from './api'

export const normalizarRol = (rol) => ({ administrador: 'admin', admin: 'admin', vendedor: 'vendedor', cliente: 'cliente' })[String(rol || '').toLowerCase()] || 'cliente'
export const normalizarUsuario = (usuario) => usuario ? { ...usuario, rol: normalizarRol(usuario.rol) } : null

// Envía únicamente los campos aceptados por la API; el servidor valida roles y contraseñas.
const preparar = (datos) => {
  const campos = ['nombre', 'apellidos', 'correo', 'password', 'activo', 'run', 'region', 'comuna', 'direccion']
  const cuerpo = Object.fromEntries(campos.filter((campo) => datos[campo] !== undefined).map((campo) => [campo, datos[campo]]))
  if (!cuerpo.password) delete cuerpo.password
  if (datos.rol !== undefined) cuerpo.rol = normalizarRol(datos.rol).toUpperCase()
  return cuerpo
}
export const obtenerUsuarios = async () => (await apiRequest('/usuarios')).map(normalizarUsuario)
export const obtenerUsuarioPorId = async (id) => normalizarUsuario(await apiRequest(`/usuarios/${encodeURIComponent(id)}`))
export const crearUsuario = async (datos) => normalizarUsuario(await apiRequest('/usuarios', { method: 'POST', body: preparar(datos) }))
export const actualizarUsuario = async (id, datos) => normalizarUsuario(await apiRequest(`/usuarios/${encodeURIComponent(id)}`, { method: 'PATCH', body: preparar(datos) }))
export const eliminarUsuario = (id) => apiRequest(`/usuarios/${encodeURIComponent(id)}`, { method: 'DELETE' })
export default { obtenerUsuarios, obtenerUsuarioPorId, crearUsuario, actualizarUsuario, eliminarUsuario }
