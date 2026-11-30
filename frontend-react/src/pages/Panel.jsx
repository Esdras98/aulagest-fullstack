
import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Panel() {
  const nombre = sessionStorage.getItem('aulagest_nombre')
  const rol = sessionStorage.getItem('aulagest_rol')

  const [actividades, setActividades] = useState([])
  const [titulo, setTitulo] = useState('')
  const [materia, setMateria] = useState('')
  const [editando, setEditando] = useState(null)
  const [filtro, setFiltro] = useState('todas')
  const [busqueda, setBusqueda] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)

  async function cargarActividades() {
    try {
      const datos = await api('/actividades')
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

  async function guardarActividad(e) {
    e.preventDefault()
    setError('')
    setMensaje('')
    setGuardando(true)

    try {
      const datos = {
        titulo: titulo.trim(),
        materia: materia.trim(),
        completada: editando?.completada ?? false
      }

      await api(
        editando ? `/actividades/${editando._id}` : '/actividades',
        {
          method: editando ? 'PUT' : 'POST',
          body: JSON.stringify(datos)
        }
      )

      setMensaje(
        editando
          ? 'Actividad actualizada correctamente.'
          : 'Actividad creada correctamente.'
      )

      limpiarFormulario()
      await cargarActividades()
    } catch (error) {
      setError(error.message)
    } finally {
      setGuardando(false)
    }
  }

  function limpiarFormulario() {
    setTitulo('')
    setMateria('')
    setEditando(null)
  }

  function editarActividad(actividad) {
    setEditando(actividad)
    setTitulo(actividad.titulo)
    setMateria(actividad.materia)
    setError('')
    setMensaje('')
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

      limpiarFormulario()
      await cargarActividades()
    } catch (error) {
      setError(error.message)
    }
  }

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

      if (editando?._id === id) limpiarFormulario()

      setMensaje('Actividad eliminada correctamente.')
      await cargarActividades()
    } catch (error) {
      setError(error.message)
    }
  }

  const completadas = actividades.filter(
    actividad => actividad.completada
  ).length

  const pendientes = actividades.length - completadas

  const actividadesFiltradas = actividades.filter(actividad => {
    const coincideEstado =
      filtro === 'todas' ||
      (filtro === 'pendientes' && !actividad.completada) ||
      (filtro === 'completadas' && actividad.completada)

    const texto = `${actividad.titulo} ${actividad.materia}`

    return coincideEstado &&
      texto.toLowerCase().includes(busqueda.toLowerCase())
  })

  return (
    <div className="dashboard">

      <section className="card">
        <div className="eyebrow">PANEL PRINCIPAL</div>
        <h1>Hola, {nombre}</h1>
        <p>Organiza tus actividades y mejora tu aprendizaje.</p>
        <p>Rol: {rol}</p>
      </section>

      <div className="stats-grid">
        <section className="card stat-card">
          <p>Total de actividades</p>
          <h2>{actividades.length}</h2>
        </section>

        <section className="card stat-card">
          <p>Pendientes</p>
          <h2>{pendientes}</h2>
        </section>

        <section className="card stat-card">
          <p>Completadas</p>
          <h2>{completadas}</h2>
        </section>
      </div>

      <section className="card">
        <h2>
          {editando ? 'Editar actividad' : 'Nueva actividad'}
        </h2>

        <form onSubmit={guardarActividad}>
          <label>
            Título de la actividad
            <input
              value={titulo}
              onChange={e => setTitulo(e.target.value)}
              placeholder="Ej. Proyecto final"
              minLength={3}
              maxLength={120}
              required
            />
          </label>

          <label>
            Materia
            <input
              value={materia}
              onChange={e => setMateria(e.target.value)}
              placeholder="Ej. Desarrollo Full Stack"
              maxLength={80}
              required
            />
          </label>

          <button type="submit" disabled={guardando}>
            {guardando
              ? 'Guardando...'
              : editando
                ? 'Guardar cambios'
                : 'Agregar actividad'}
          </button>

          {editando && (
            <button
              type="button"
              className="ghost"
              onClick={limpiarFormulario}
            >
              Cancelar edición
            </button>
          )}
        </form>

        {error && <p className="error">{error}</p>}
        {mensaje && <p className="success-message">{mensaje}</p>}
      </section>

      <section className="card">
        <h2>Mis actividades</h2>

        <div className="filters">
          <input
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar actividad o materia..."
          />

          <select
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
          >
            <option value="todas">Todas</option>
            <option value="pendientes">Pendientes</option>
            <option value="completadas">Completadas</option>
          </select>
        </div>

        {cargando ? (
          <p>Cargando actividades...</p>
        ) : actividadesFiltradas.length === 0 ? (
          <p>No se encontraron actividades.</p>
        ) : (
          actividadesFiltradas.map(actividad => (
            <article
              className="activity-item"
              key={actividad._id}
            >
              <div>
                <h3>{actividad.titulo}</h3>
                <p>{actividad.materia}</p>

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
                  className="ghost"
                  onClick={() => editarActividad(actividad)}
                >
                  Editar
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
