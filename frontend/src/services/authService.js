import { apiRequest, obtenerToken, guardarToken, borrarToken } from './api'
import { normalizarUsuario } from './usuariosService'

let estado = { usuario: null, cargando: true }
let restauracion
let temporizador
let revision = 0
let inicializado = false
const oyentes = new Set()
const publicar = (usuario, cargando = false) => {
  estado = { usuario: normalizarUsuario(usuario), cargando }
  oyentes.forEach((avisar) => avisar())
}
export const suscribirSesion = (avisar) => { oyentes.add(avisar); return () => oyentes.delete(avisar) }
export const estadoSesion = () => estado
export const obtenerSesion = () => estado.usuario
export function inicializarSesion() {
  if (!inicializado) { inicializado = true; return restaurarSesion() }
}

// Cierra la misma sesión para Navbar y rutas; conserva el carrito de este dispositivo.
export function cerrarSesion() {
  revision++
  clearTimeout(temporizador)
  borrarToken()
  publicar(null)
}
window.addEventListener('ferreteria:sesion-expirada', cerrarSesion)

// Ayuda a la interfaz a cerrar por vencimiento. La firma se valida en Spring Security.
function programarVencimiento(token) {
  clearTimeout(temporizador)
  try {
    const datos = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    const restante = datos.exp * 1000 - Date.now()
    if (restante <= 0) { cerrarSesion(); return false }
    temporizador = setTimeout(cerrarSesion, Math.min(restante, 2147483647))
  } catch { /* La consulta /me rechazará también un token con formato inválido. */ }
  return true
}

// Al recargar consulta el perfil real: los permisos no se reconstruyen desde localStorage.
export function restaurarSesion() {
  if (restauracion) return restauracion
  const token = obtenerToken()
  if (!token || !programarVencimiento(token)) { publicar(null); return Promise.resolve(null) }
  const version = revision
  publicar(estado.usuario, true)
  restauracion = apiRequest('/auth/me').then((usuario) => {
    if (version === revision) publicar(usuario)
    return estado.usuario
  }).catch(() => {
    if (version === revision) cerrarSesion()
    return null
  }).finally(() => { restauracion = null })
  return restauracion
}

// Las credenciales se comprueban en el servidor y nunca se persisten en este dispositivo.
export async function iniciarSesion(correo, password) {
  const datos = await apiRequest('/auth/login', { method: 'POST', auth: false, body: { correo: correo.trim().toLowerCase(), password } })
  if (!datos?.token || !datos.usuario?.id) throw new Error('La respuesta de autenticación del servidor está incompleta.')
  inicializado = true
  revision++
  guardarToken(datos.token)
  if (!programarVencimiento(datos.token)) throw new Error('La sesión recibida ha expirado.')
  publicar(datos.usuario)
  return estado.usuario
}

// No enviamos roles en el registro público; el backend crea siempre un CLIENTE.
export async function registrarUsuario(datos) {
  const campos = ['nombre', 'apellidos', 'correo', 'password', 'run', 'region', 'comuna', 'direccion']
  const cuerpo = Object.fromEntries(campos.filter((campo) => datos[campo] !== undefined).map((campo) => [campo, datos[campo]]))
  if (cuerpo.correo) cuerpo.correo = cuerpo.correo.trim().toLowerCase()
  return normalizarUsuario(await apiRequest('/auth/register', { method: 'POST', auth: false, body: cuerpo }))
}
