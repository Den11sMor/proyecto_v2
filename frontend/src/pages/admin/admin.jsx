import { Link } from 'react-router'
import useAuth from '../../hooks/useAuth'
import useConsulta from '../../hooks/useConsulta'
import { obtenerProductos } from '../../services/productosService'
import { obtenerUsuarios } from '../../services/usuariosService'
import { obtenerPedidos } from '../../services/pedidosService'

// Cada indicador conserva sus estados aunque falle otra consulta del panel.
function Indicador({ consulta, etiqueta, vacio, ruta }) {
  return (
    <article className="dashboard-card" aria-busy={consulta.cargando}>
      <p>{etiqueta}</p>
      {consulta.cargando && <p role="status">Cargando...</p>}
      {consulta.error && (
        <div role="alert">
          <p className="error">{consulta.error}</p>
          <button type="button" onClick={consulta.cargar}>Reintentar</button>
        </div>
      )}
      {!consulta.cargando && !consulta.error && (
        <>
          <h2>{consulta.datos.length}</h2>
          {consulta.datos.length === 0 && <p>{vacio}</p>}
        </>
      )}
      {ruta && <Link className="btn" to={ruta}>Ver {etiqueta.toLowerCase()}</Link>}
    </article>
  )
}

// Consulta indicadores del personal sin solicitar usuarios para vendedores.
function Admin() {
  const { cargando, esAdministrador, esPersonal } = useAuth()
  const habilitada = !cargando && (esAdministrador || esPersonal)
  const productos = useConsulta(obtenerProductos, { inicial: [], habilitada })
  const pedidos = useConsulta(obtenerPedidos, { inicial: [], habilitada })
  const usuarios = useConsulta(obtenerUsuarios, {
    inicial: [],
    habilitada: !cargando && esAdministrador,
  })

  if (cargando) return <p role="status">Cargando sesión...</p>
  if (!habilitada) return <p role="alert">El panel está disponible solo para el personal.</p>

  return (
    <>
      <h1>Panel de administración</h1>
      <p>Resumen general de la tienda.</p>

      <section className="dashboard">
        <Indicador
          consulta={productos}
          etiqueta="Productos registrados"
          vacio="No hay productos registrados."
          ruta={esAdministrador ? '/admin/productos' : undefined}
        />
        <Indicador
          consulta={pedidos}
          etiqueta="Pedidos registrados"
          vacio="No hay pedidos registrados."
          ruta={esAdministrador ? '/admin/pedidos' : undefined}
        />
        {esAdministrador && (
          <Indicador
            consulta={usuarios}
            etiqueta="Usuarios registrados"
            vacio="No hay usuarios registrados."
            ruta="/admin/usuarios"
          />
        )}
      </section>
      {esAdministrador && (
        <div className="admin-actions">
          <Link className="btn" to="/admin/contacto">Ver mensajes de contacto</Link>
        </div>
      )}
    </>
  )
}

export default Admin
