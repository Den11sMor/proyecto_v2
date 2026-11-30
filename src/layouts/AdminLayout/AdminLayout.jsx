import { Link, Navigate, Outlet, useLocation } from 'react-router'
import useAuth from '../../hooks/useAuth'

export function SoloAdministrador({ children }) {
  const { cargando, esAdministrador } = useAuth()
  if (cargando) return <p role="status">Validando sesión…</p>
  return esAdministrador ? children : <section><h1>Acceso denegado</h1><p>Esta función requiere permisos de administrador.</p></section>
}

export default function AdminLayout() {
  const { cargando, autenticado, esPersonal, esAdministrador, cerrarSesion } = useAuth()
  const location = useLocation()
  // La ruta también se protege al escribir su dirección directamente en el navegador.
  if (cargando) return <p role="status">Validando sesión…</p>
  if (!autenticado) return <Navigate to="/login" state={{ desde: location.pathname }} replace />
  if (!esPersonal) return <section className="formulario-container"><h1>Acceso denegado</h1><p>No tienes permisos de administración.</p><Link to="/">Volver a la tienda</Link></section>
  return <div className="admin-layout">
    <header className="admin-header"><Link to="/admin"><strong>Panel administrativo</strong></Link><Link to="/">Volver a la tienda</Link><button onClick={cerrarSesion}>Cerrar sesión</button></header>
    <div className="admin-body"><aside className="admin-sidebar"><nav aria-label="Administración">
      <Link to="/admin">Resumen</Link><Link to="/admin/pedidos">Pedidos</Link>
      {esAdministrador && <><Link to="/admin/productos">Productos</Link><Link to="/admin/usuarios">Usuarios</Link><Link to="/admin/contacto">Consultas de contacto</Link></>}
    </nav></aside><main className="admin-content"><Outlet /></main></div>
  </div>
}
