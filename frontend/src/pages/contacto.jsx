import { useState } from 'react'
import { enviarContacto } from '../services/contactosService'

export default function Contacto() {
  const [datos, setDatos] = useState({ nombre: '', correo: '', mensaje: '' })
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const cambiar = (event) => { setDatos({ ...datos, [event.target.name]: event.target.value }); setMensaje(''); setError('') }
  // El mensaje de éxito se muestra cuando la base de datos confirma la recepción.
  const enviar = async (event) => {
    event.preventDefault(); setEnviando(true); setError(''); setMensaje('')
    try {
      await enviarContacto(datos)
      setDatos({ nombre: '', correo: '', mensaje: '' })
      setMensaje('Tu consulta quedó guardada para que la revise el administrador.')
    } catch (fallo) { setError(fallo.message) }
    finally { setEnviando(false) }
  }
  return <main className="pagina-contacto"><section className="formulario-container"><h1>Contáctanos</h1>
    <p>Déjanos tu consulta. Se guardará para revisión en el panel de la ferretería.</p>
    <form onSubmit={enviar}>
      <label htmlFor="contacto-nombre">Nombre</label><input id="contacto-nombre" name="nombre" value={datos.nombre} onChange={cambiar} maxLength={100} required />
      <label htmlFor="contacto-correo">Correo</label><input id="contacto-correo" name="correo" type="email" value={datos.correo} onChange={cambiar} maxLength={100} required />
      <label htmlFor="contacto-mensaje">Mensaje</label><textarea id="contacto-mensaje" name="mensaje" value={datos.mensaje} onChange={cambiar} maxLength={2000} required />
      {error && <p className="error" role="alert">{error}</p>}{mensaje && <p className="success" role="status">{mensaje}</p>}
      <button type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Enviar mensaje'}</button>
    </form></section></main>
}
