import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()

  async function iniciarSesion(e) {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      const datos = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })

      sessionStorage.setItem('aulagest_token', datos.token)
      sessionStorage.setItem('aulagest_nombre', datos.nombre)
      sessionStorage.setItem('aulagest_rol', datos.rol || 'usuario')

      navigate('/panel')
    } catch (error) {
      setError(error.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <section className="auth-card">
      <div className="eyebrow">PLATAFORMA ACADÉMICA</div>
      <h1>Tu espacio para avanzar.</h1>
      <p>Inicia sesión y administra tus actividades escolares.</p>

      <form onSubmit={iniciarSesion}>
        <label>
          Correo electrónico
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            required
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            minLength={8}
            required
          />
        </label>

        <button type="submit" disabled={cargando}>
          {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <Link to="/registro" className="link">
        ¿No tienes cuenta? Regístrate
      </Link>
    </section>
  )
}