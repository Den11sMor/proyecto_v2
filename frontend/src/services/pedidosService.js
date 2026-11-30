import { apiRequest } from './api'

// El cliente solo envía IDs y cantidades; el servidor calcula precios, stock y total.
export const crearPedido = (carrito, entrega) => apiRequest('/pedidos', { method: 'POST', body: {
  tipoEntrega: entrega.tipoEntrega,
  ...(entrega.tipoEntrega === 'DESPACHO' ? { direccion: entrega.direccion } : {}),
  items: carrito.map((producto) => ({ productoId: producto.id, cantidad: producto.cantidad })),
} })
export const obtenerPedidos = () => apiRequest('/pedidos')
export const obtenerPedido = (id) => apiRequest(`/pedidos/${encodeURIComponent(id)}`)
export const cambiarEstadoPedido = (id, estado) => apiRequest(`/pedidos/${encodeURIComponent(id)}/estado`, { method: 'PATCH', body: { estado } })
