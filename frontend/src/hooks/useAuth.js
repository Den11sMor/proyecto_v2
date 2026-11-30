import { useEffect, useSyncExternalStore } from 'react'
import { estadoSesion, suscribirSesion, inicializarSesion, cerrarSesion } from '../services/authService'

// Una sesión compartida mantiene sincronizados Navbar, páginas y permisos.
export default function useAuth() {
  const { usuario, cargando } = useSyncExternalStore(suscribirSesion, estadoSesion)
  useEffect(() => { inicializarSesion() }, [])
  return { usuario, cargando, autenticado: Boolean(usuario), esAdministrador: usuario?.rol === 'admin',
    esPersonal: ['admin', 'vendedor'].includes(usuario?.rol), cerrarSesion }
}
