import { useEffect, useState } from 'react'
import { obtenerContactos } from '../../services/contactosService'

export default function ContactosAdmin() {
  const [consultas, setConsultas] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  // Lee las consultas recibidas desde la misma base de datos que utiliza el formulario público.
  useEffect(() => {
    let activo = true
    obtenerContactos().then((datos) => { if (activo) setConsultas(datos) })
      .catch((fallo) => { if (activo) setError(fallo.message) })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [])
  return <section><h1>Consultas de contacto</h1>{error && <p role="alert" className="error">{error}</p>}
    {cargando && <p role="status">Cargando consultas…</p>}
    {!cargando && !error && !consultas.length && <p>No hay consultas recibidas.</p>}
    {consultas.map((consulta) => <article className="pedido-card" key={consulta.id}><h2>{consulta.nombre}</h2><p>{consulta.correo}</p><p>{new Date(consulta.fecha).toLocaleString('es-CL')}</p><p className="texto-mensaje">{consulta.mensaje}</p></article>)}
  </section>
}
