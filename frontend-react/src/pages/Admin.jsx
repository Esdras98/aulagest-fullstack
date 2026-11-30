import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Admin() {
  const [actividades, setActividades] = useState([])
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')

  async function cargarActividades() {
    try {
      const datos = await api('/actividades/admin/todas')
      setActividades(datos)
    } catch (error) {
      setError(error.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarActividades()
  }, [])

  async function eliminarActividad(id) {
    if (!window.confirm('¿Deseas eliminar esta actividad?')) {
      return
    }

    setError('')
    setMensaje('')

    try {
      await api(`/actividades/${id}`, {
        method: 'DELETE'
      })

      setMensaje('Actividad eliminada correctamente.')
      await cargarActividades()
    } catch (error) {
      setError(error.message)
    }
  }

  async function cambiarEstado(actividad) {
    setError('')
    setMensaje('')

    try {
      await api(`/actividades/${actividad._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          titulo: actividad.titulo,
          materia: actividad.materia,
          completada: !actividad.completada
        })
      })

      setMensaje('Actividad actualizada correctamente.')
      await cargarActividades()
    } catch (error) {
      setError(error.message)
    }
  }

  const resultados = actividades.filter(actividad => {
    const texto = `${actividad.titulo} ${actividad.materia} ${actividad.usuario?.nombre || ''}`

    return texto.toLowerCase().includes(
      busqueda.toLowerCase()
    )
  })

  return (
    <div className="dashboard">

      <section className="card">
        <div className="eyebrow">
          ACCESO ADMINISTRATIVO
        </div>

        <h1>Panel de administración</h1>

        <p>
          Consulta y administra las actividades
          registradas por los estudiantes.
        </p>
      </section>

      <div className="stats-grid">
        <section className="card stat-card">
          <p>Total de actividades</p>
          <h2>{actividades.length}</h2>
        </section>

        <section className="card stat-card">
          <p>Pendientes</p>
          <h2>
            {actividades.filter(a => !a.completada).length}
          </h2>
        </section>

        <section className="card stat-card">
          <p>Completadas</p>
          <h2>
            {actividades.filter(a => a.completada).length}
          </h2>
        </section>
      </div>

      <section className="card">
        <h2>Actividades de todos los usuarios</h2>

        <input
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          placeholder="Buscar estudiante, actividad o materia..."
        />

        {error && <p className="error">{error}</p>}

        {mensaje && (
          <p className="success-message">{mensaje}</p>
        )}

        {cargando ? (
          <p>Cargando actividades...</p>
        ) : resultados.length === 0 ? (
          <p>No se encontraron actividades.</p>
        ) : (
          resultados.map(actividad => (
            <article
              className="activity-item"
              key={actividad._id}
            >
              <div>
                <h3>{actividad.titulo}</h3>

                <p>Materia: {actividad.materia}</p>

                <p>
                  Usuario: {actividad.usuario?.nombre || 'Desconocido'}
                </p>

                <p>
                  Correo: {actividad.usuario?.email || 'No disponible'}
                </p>

                <span className={
                  actividad.completada
                    ? 'status-complete'
                    : 'status-pending'
                }>
                  {actividad.completada
                    ? 'Completada'
                    : 'Pendiente'}
                </span>
              </div>

              <div className="activity-actions">
                <button
                  className="ghost"
                  onClick={() => cambiarEstado(actividad)}
                >
                  {actividad.completada
                    ? 'Marcar pendiente'
                    : 'Completar'}
                </button>

                <button
                  className="danger"
                  onClick={() => eliminarActividad(actividad._id)}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  )
}