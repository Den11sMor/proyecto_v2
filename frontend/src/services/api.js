const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8088/api/v1').replace(/\/$/, '')
const TOKEN_KEY = 'ferreteria_jwt'

// El JWT sobrevive a las recargas de esta pestaña; nunca guardamos contraseñas en el navegador.
export const obtenerToken = () => sessionStorage.getItem(TOKEN_KEY)
export const guardarToken = (token) => sessionStorage.setItem(TOKEN_KEY, token)
export const borrarToken = () => sessionStorage.removeItem(TOKEN_KEY)

export class ApiError extends Error {
  constructor(status, mensaje, errores = {}) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status
    this.errores = errores
  }
}

// Centraliza URL, JSON, JWT y errores. Un fallo HTTP nunca se convierte en éxito local.
export async function apiRequest(ruta, { body, auth = true, ...opciones } = {}) {
  const headers = new Headers(opciones.headers)
  const token = auth ? obtenerToken() : null
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  let respuesta
  try {
    respuesta = await fetch(`${BASE_URL}${ruta}`, { ...opciones, headers, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, 'No se pudo conectar con el servidor. Comprueba que el backend esté iniciado.')
  }
  if (respuesta.status === 204) return undefined
  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    if (respuesta.status === 401 && auth && token) {
      borrarToken()
      window.dispatchEvent(new Event('ferreteria:sesion-expirada'))
    }
    const errores = datos?.errors || datos?.errores || {}
    const detalle = Object.values(errores).join(' ')
    throw new ApiError(respuesta.status, `${datos?.message || datos?.mensaje || `No se pudo completar la operación (${respuesta.status}).`}${detalle ? ` ${detalle}` : ''}`, errores)
  }
  return datos
}
