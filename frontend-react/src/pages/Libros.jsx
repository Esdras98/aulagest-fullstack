import { useState } from 'react'
import { api } from '../api'

export default function Libros() {
  const [consulta, setConsulta] = useState('')
  const [libros, setLibros] = useState([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [buscado, setBuscado] = useState(false)

  async function buscarLibros(e) {
    e.preventDefault()

    setError('')
    setLibros([])
    setBuscado(false)

    if (consulta.trim().length < 2) {
      setError('Ingresa al menos dos caracteres.')
      return
    }

    setCargando(true)

    try {
      const datos = await api(
        `/libros/buscar?q=${encodeURIComponent(consulta.trim())}`
      )

      setLibros(datos)
      setBuscado(true)
    } catch (error) {
      setError(error.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="dashboard">

      <section className="card">
        <div className="eyebrow">
          RECURSOS ACADÉMICOS
        </div>

        <h1>Biblioteca digital</h1>

        <p>
          Encuentra libros y recursos bibliográficos
          para complementar tus actividades escolares.
        </p>

        <form onSubmit={buscarLibros}>
          <label>
            Buscar por título, autor o materia

            <input
              value={consulta}
              onChange={e => setConsulta(e.target.value)}
              placeholder="Ej. Programación, matemáticas, JavaScript"
              minLength={2}
              maxLength={100}
              required
            />
          </label>

          <button type="submit" disabled={cargando}>
            {cargando ? 'Buscando...' : 'Buscar libros'}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        <p className="api-credit">
          Información proporcionada por Open Library.
        </p>
      </section>

      {cargando && (
        <section className="card">
          <p>Consultando biblioteca digital...</p>
        </section>
      )}

      {buscado && (
        <section className="card">
          <h2>Resultados de búsqueda</h2>

          <p>{libros.length} libros encontrados.</p>

          {libros.length === 0 && (
            <p>No se encontraron resultados.</p>
          )}

          <div className="books-grid">
            {libros.map(libro => (
              <article className="book-card" key={libro.id}>

                {libro.portada ? (
                  <img
                    className="book-cover"
                    src={libro.portada}
                    alt={`Portada de ${libro.titulo}`}
                    loading="lazy"
                  />
                ) : (
                  <div className="book-placeholder">
                    Sin portada
                  </div>
                )}

                <h3>{libro.titulo}</h3>

                <p>Autor: {libro.autor}</p>

                <p>Publicación: {libro.anio}</p>

                <a
                  className="book-link"
                  href={libro.enlace}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Consultar libro
                </a>

              </article>
            ))}
          </div>
        </section>
      )}

    </div>
  )
}