import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import useStoredValue from '../hooks/useStoredValue'
import useAuth from '../hooks/useAuth'
import { STORAGE_KEYS } from '../utils/constants'
import { obtenerCarrito, sincronizarCarrito, actualizarCantidadCarrito, eliminarDelCarrito, vaciarCarrito, calcularImportes } from '../services/carritoService'
import { crearPedido } from '../services/pedidosService'
import CartItem from '../components/cart/CartItem'
import CartSummary from '../components/cart/CartSummary'

export default function Carrito() {
  const guardados = useStoredValue(STORAGE_KEYS.CART)
  const productos = Array.isArray(guardados) ? guardados : obtenerCarrito()
  const { autenticado, cargando } = useAuth()
  const navigate = useNavigate()
  const [mensaje, setMensaje] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [verificando, setVerificando] = useState(true)
  const [entrega, setEntrega] = useState({ tipoEntrega: 'RETIRO', direccion: '' })
  useEffect(() => {
    let activo = true
    sincronizarCarrito().catch((error) => { if (activo) setMensaje(error.message) })
      .finally(() => { if (activo) setVerificando(false) })
    return () => { activo = false }
  }, [])
  // Espera los cambios de cantidad para mostrar exactamente los datos aceptados por el servicio.
  const ejecutar = async (accion) => {
    setOcupado(true)
    setMensaje('')
    try { await accion() } catch (error) { setMensaje(error.message) }
    finally { setOcupado(false) }
  }
  // Una compra se confirma solo después del POST exitoso. Un error conserva el carrito.
  const comprar = async (event) => {
    event.preventDefault()
    if (!autenticado) { navigate('/login', { state: { desde: '/carrito' } }); return }
    await ejecutar(async () => {
      const pedido = await crearPedido(productos, entrega)
      vaciarCarrito()
      navigate('/mis-pedidos', { state: { confirmado: pedido.id } })
    })
  }
  const invalidos = productos.some((producto) => producto.noDisponible || producto.cantidad > producto.stock)
  return <main className="pagina-carrito">
    <h1>Carrito de compras</h1><Link to="/productos">Seguir comprando</Link>
    {mensaje && <p className="error" role="alert">{mensaje}</p>}
    {verificando && <p role="status">Comprobando precios y existencias…</p>}
    <section className="lista-carrito" aria-label="Productos en el carrito">
      {productos.length ? productos.map((producto) => <CartItem key={producto.id} producto={producto} ocupado={ocupado || verificando}
        onCantidad={(cantidad) => ejecutar(() => actualizarCantidadCarrito(producto.id, cantidad))}
        onEliminar={() => ejecutar(() => eliminarDelCarrito(producto.id))} />) : <p>Tu carrito está vacío.</p>}
    </section>
    {!!productos.length && <button disabled={ocupado} onClick={() => ejecutar(vaciarCarrito)}>Vaciar carrito</button>}
    <CartSummary importes={calcularImportes(productos)} />
    {!!productos.length && <section className="formulario-container"><h2>Confirmar pedido</h2>
      <p>El stock y el total definitivo se comprueban al confirmar. El pedido se registra pendiente de pago.</p>
      <form onSubmit={comprar}>
        <label htmlFor="tipo-entrega">Forma de entrega</label>
        <select id="tipo-entrega" value={entrega.tipoEntrega} onChange={(e) => setEntrega({ ...entrega, tipoEntrega: e.target.value })}>
          <option value="RETIRO">Retiro en tienda</option><option value="DESPACHO">Despacho</option>
        </select>
        {entrega.tipoEntrega === 'DESPACHO' && <><label htmlFor="direccion-entrega">Dirección de despacho</label>
          <input id="direccion-entrega" maxLength={300} required value={entrega.direccion} onChange={(e) => setEntrega({ ...entrega, direccion: e.target.value })} /></>}
        <button disabled={ocupado || verificando || cargando || invalidos} type="submit">{ocupado ? 'Procesando…' : autenticado ? 'Confirmar pedido' : 'Iniciar sesión para comprar'}</button>
      </form>
    </section>}
  </main>
}
