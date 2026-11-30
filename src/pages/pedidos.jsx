import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import useAuth from '../hooks/useAuth'
import { obtenerPedidos, cambiarEstadoPedido } from '../services/pedidosService'
import useConsulta from '../hooks/useConsulta'

const precio = (importe) => Number(importe).toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })
const transiciones = (pedido) => ({ PENDIENTE: ['PREPARACION', 'CANCELADO'], PREPARACION: [pedido.tipoEntrega === 'RETIRO' ? 'ENTREGADO' : 'DESPACHADO', 'CANCELADO'], DESPACHADO: ['ENTREGADO'] })[pedido.estado] || []

export default function Pedidos({ administracion = false }) {
  const { cargando, autenticado, esPersonal, usuario } = useAuth()
  const location = useLocation()
  const { datos, cargando: cargandoDatos, error: errorConsulta, cargar } = useConsulta(obtenerPedidos, { inicial: [], habilitada: autenticado })
  const pedidos = !administracion && esPersonal ? datos.filter((pedido) => pedido.usuarioId === usuario?.id) : datos
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  // Cambiar un estado espera la respuesta de Spring; cancelar repone stock solo en el backend.
  const actualizar = async (id, estado) => {
    if (!window.confirm(`¿Cambiar el pedido a ${estado}?`)) return
    setOcupado(true)
    try { await cambiarEstadoPedido(id, estado); await cargar() }
    catch (fallo) { setError(fallo.message) }
    finally { setOcupado(false) }
  }
  if (cargando) return <p role="status">Validando sesión…</p>
  if (!autenticado) return <Navigate to="/login" state={{ desde: location.pathname }} replace />
  return <section className="pagina-pedidos"><h1>{administracion ? 'Administración de pedidos' : 'Mis pedidos'}</h1>
    {location.state?.confirmado && <p className="success" role="status">Pedido confirmado y guardado. Número: {location.state.confirmado}</p>}
    {(error || errorConsulta) && <p className="error" role="alert">{error || errorConsulta}</p>}
    <button onClick={cargar} disabled={ocupado}>Actualizar pedidos</button>
    {cargandoDatos ? <p role="status">Cargando pedidos…</p> : !pedidos.length && !error && !errorConsulta ? <p>No hay pedidos registrados. <Link to="/productos">Ver productos</Link></p> : null}
    {pedidos.map((pedido) => <article className="pedido-card" key={pedido.id} data-testid="pedido">
      <h2>Pedido {pedido.id}</h2><p>{new Date(pedido.fecha).toLocaleString('es-CL')}</p>
      <p>Estado: <strong>{pedido.estado}</strong> · Entrega: {pedido.tipoEntrega}</p>
      {pedido.direccion && <p>Dirección: {pedido.direccion}</p>}
      <ul>{pedido.items.map((item) => <li key={item.productoId}>{item.nombre} × {item.cantidad} — {precio(item.subtotal)}</li>)}</ul>
      <p>Total confirmado: <strong>{precio(pedido.total)}</strong></p>
      {administracion && esPersonal && transiciones(pedido).map((estado) => <button disabled={ocupado} key={estado} onClick={() => actualizar(pedido.id, estado)}>{estado}</button>)}
    </article>)}
  </section>
}
