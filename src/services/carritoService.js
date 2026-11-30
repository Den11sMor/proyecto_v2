import { STORAGE_KEYS } from '../utils/constants'
import { getStorageItem, setStorageItem } from '../utils/storage'
import { obtenerProductoPorId } from './productosService'

const cantidadValida = (valor) => {
  const cantidad = Number(valor)
  if (!Number.isInteger(cantidad) || cantidad < 1) throw new Error('La cantidad debe ser un entero mayor que cero.')
  return cantidad
}
const validarStock = (producto, cantidad) => {
  if (!producto || cantidad > Number(producto.stock)) throw new Error('No hay suficiente stock disponible.')
}
export const obtenerCarrito = () => {
  const datos = getStorageItem(STORAGE_KEYS.CART, [])
  return Array.isArray(datos) ? datos : []
}
const guardarCarrito = (carrito) => {
  if (!setStorageItem(STORAGE_KEYS.CART, carrito)) throw new Error('No se pudo guardar el carrito.')
  return carrito
}

// Consulta el stock real antes de agregar y cuenta las unidades que ya estaban en el carrito.
export async function agregarAlCarrito(producto, cantidad = 1) {
  if (!producto?.id) throw new Error('El producto no es válido.')
  const unidades = cantidadValida(cantidad)
  const actual = await obtenerProductoPorId(producto.id)
  const carrito = obtenerCarrito()
  const existente = carrito.find((item) => String(item.id) === String(actual.id))
  const acumulada = unidades + (existente?.cantidad || 0)
  validarStock(actual, acumulada)
  return guardarCarrito(existente
    ? carrito.map((item) => item.id === actual.id ? { ...actual, cantidad: acumulada } : item)
    : [...carrito, { ...actual, cantidad: unidades }])
}

// Vuelve a consultar el producto: otra compra puede haber cambiado su precio o existencias.
export async function actualizarCantidadCarrito(id, cantidad) {
  const unidades = cantidadValida(cantidad)
  const actual = await obtenerProductoPorId(id)
  const carrito = obtenerCarrito()
  if (!carrito.some((item) => String(item.id) === String(id))) throw new Error('Producto no encontrado en el carrito.')
  validarStock(actual, unidades)
  return guardarCarrito(carrito.map((item) => String(item.id) === String(id) ? { ...actual, cantidad: unidades } : item))
}

// Actualiza precios y disponibilidad al abrir la página, sin borrar artículos silenciosamente.
export async function sincronizarCarrito() {
  const original = obtenerCarrito()
  const revisado = await Promise.all(original.map(async (item) => {
    try {
      const actual = await obtenerProductoPorId(item.id)
      return { ...actual, cantidad: item.cantidad, noDisponible: false }
    } catch (error) {
      if (error.status === 404) return { ...item, stock: 0, noDisponible: true }
      throw error
    }
  }))
  // No pisa cambios realizados mientras las consultas estaban pendientes.
  if (JSON.stringify(original) === JSON.stringify(obtenerCarrito())) guardarCarrito(revisado)
  return obtenerCarrito()
}
export const eliminarDelCarrito = (id) => guardarCarrito(obtenerCarrito().filter((item) => String(item.id) !== String(id)))
export const vaciarCarrito = () => guardarCarrito([])
export const obtenerCantidadCarrito = () => obtenerCarrito().reduce((suma, item) => suma + Number(item.cantidad), 0)
export const obtenerSubtotalCarrito = () => calcularImportes().total
// Los precios incluyen IVA: se separa el neto sin cobrar dos veces el impuesto.
export const calcularImportes = (carrito = obtenerCarrito()) => {
  const total = carrito.reduce((suma, item) => suma + Number(item.precio) * Number(item.cantidad), 0)
  const neto = Math.round(total / 1.19)
  return { subtotal: total, neto, iva: total - neto, total }
}
