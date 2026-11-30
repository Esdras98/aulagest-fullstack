import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Registro() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()

  async function registrar(e) {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      await api('/auth/registro', {
        method: 'POST',
        body: JSON.stringify({
          nombre,
          email,
          password
        })
      })

      navigate('/login')
    } catch (error) {
      setError(error.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <section className="auth-card">
      <div className="eyebrow">PLATAFORMA ACADÉMICA</div>
      <h1>Crea tu cuenta</h1>
      <p>Organiza tus actividades académicas con AulaGest.</p>

      <form onSubmit={registrar}>
        <label>
          Nombre
          <input
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            placeholder="Tu nombre"
            maxLength={80}
            required
          />
        </label>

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
            maxLength={72}
            required
          />
        </label>

        <button type="submit" disabled={cargando}>
          {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <Link to="/login" className="link">
        Ya tengo una cuenta
      </Link>
    </section>
  )
}