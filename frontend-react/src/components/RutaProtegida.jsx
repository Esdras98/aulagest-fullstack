import { Navigate } from 'react-router-dom'

export default function RutaProtegida({ children, rolRequerido }) {
  const token = sessionStorage.getItem('aulagest_token')
  const rol = sessionStorage.getItem('aulagest_rol')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (rolRequerido && rol !== rolRequerido) {
    return <Navigate to="/panel" replace />
  }

  return children
}