import { apiRequest } from './api'

// El catálogo siempre procede de la base de datos del servidor.
export const obtenerProductos = (buscar = '') => apiRequest(`/productos${buscar ? `?buscar=${encodeURIComponent(buscar)}` : ''}`, { auth: false })
export const obtenerProductoPorId = (id) => apiRequest(`/productos/${encodeURIComponent(id)}`, { auth: false })
const preparar = (datos) => Object.fromEntries(['nombre', 'categoria', 'precio', 'stock', 'imagen', 'descripcion']
  .filter((campo) => datos[campo] !== undefined)
  .map((campo) => [campo, ['precio', 'stock'].includes(campo) ? Number(datos[campo]) : datos[campo]]))
export const crearProducto = (datos) => apiRequest('/productos', { method: 'POST', body: preparar(datos) })
// PATCH conserva todos los datos que el formulario no envió.
export const actualizarProducto = (id, cambios) => apiRequest(`/productos/${encodeURIComponent(id)}`, { method: 'PATCH', body: preparar(cambios) })
export const eliminarProducto = (id) => apiRequest(`/productos/${encodeURIComponent(id)}`, { method: 'DELETE' })
export default { obtenerProductos, obtenerProductoPorId, crearProducto, actualizarProducto, eliminarProducto }
