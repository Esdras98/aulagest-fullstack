import './App.css'

import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
  Link
} from 'react-router-dom'

import Login from './pages/Login'
import Registro from './pages/Registro'
import Panel from './pages/Panel'
import Libros from './pages/Libros'
import Admin from './pages/Admin'
import RutaProtegida from './components/RutaProtegida'

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()

  const token = sessionStorage.getItem('aulagest_token')
  const rol = sessionStorage.getItem('aulagest_rol')

  function cerrarSesion() {
    sessionStorage.removeItem('aulagest_token')
    sessionStorage.removeItem('aulagest_nombre')
    sessionStorage.removeItem('aulagest_rol')
    navigate('/login')
  }

  const mostrarMenu = token && (
    location.pathname === '/panel' ||
    location.pathname === '/libros' ||
    location.pathname === '/admin'
  )

  return (
    <>
      <header>
        <div className="brand">
          <span className="brand-icon">✦</span>

          <div>
            <strong>AulaGest</strong>
            <small>Organiza tu aprendizaje</small>
          </div>
        </div>

        {mostrarMenu && (
          <nav className="nav-menu">

            <Link
              to="/panel"
              className={
                location.pathname === '/panel'
                  ? 'nav-link active'
                  : 'nav-link'
              }
            >
              Mis actividades
            </Link>

            <Link
              to="/libros"
              className={
                location.pathname === '/libros'
                  ? 'nav-link active'
                  : 'nav-link'
              }
            >
              Biblioteca digital
            </Link>

            {rol === 'administrador' && (
              <Link
                to="/admin"
                className={
                  location.pathname === '/admin'
                    ? 'nav-link active'
                    : 'nav-link'
                }
              >
                Administración
              </Link>
            )}

            <button className="ghost" onClick={cerrarSesion}>
              Cerrar sesión
            </button>

          </nav>
        )}
      </header>

      <main>
        <Routes>

          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route path="/login" element={<Login />} />

          <Route path="/registro" element={<Registro />} />

          <Route
            path="/panel"
            element={
              <RutaProtegida>
                <Panel />
              </RutaProtegida>
            }
          />

          <Route
            path="/libros"
            element={
              <RutaProtegida>
                <Libros />
              </RutaProtegida>
            }
          />

          <Route
            path="/admin"
            element={
              <RutaProtegida rolRequerido="administrador">
                <Admin />
              </RutaProtegida>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>
      </main>

      <footer>
        Proyecto de Desarrollo Full Stack · React + Node.js +
        Express + MongoDB
      </footer>
    </>
  )
}