import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router'
import { iniciarSesion } from '../services/authService'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Espera el JWT del backend; una contraseña incorrecta nunca abre una sesión local.
  const manejarEnvio = async (event) => {
    event.preventDefault()
    setError('')
    setEnviando(true)
    try {
      const usuario = await iniciarSesion(correo, password)
      const regreso = location.state?.desde
      navigate(regreso?.startsWith('/') && !regreso.startsWith('//') ? regreso : ['admin', 'vendedor'].includes(usuario.rol) ? '/admin' : '/', { replace: true })
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <header><div className="logo"><Link to="/">Ferretería Los Maestros</Link></div></header>
      <main>
        <section className="formulario-container">
          <Link to="/" className="volver-inicio">← Volver al inicio</Link>
          <h1>Iniciar sesión</h1>
          <form id="form-login" onSubmit={manejarEnvio}>
            <label htmlFor="login-correo">Correo electrónico</label>
            <input id="login-correo" name="correo" type="email" maxLength={100} required value={correo} onChange={(event) => setCorreo(event.target.value)} />
            <label htmlFor="login-password">Contraseña</label>
            <input id="login-password" name="password" type="password" autoComplete="current-password" maxLength={72} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" disabled={enviando}>{enviando ? 'Ingresando…' : 'Iniciar sesión'}</button>
          </form>
          <p>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
        </section>
      </main>
    </>
  )
}

export default Login
