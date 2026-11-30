export async function api(ruta, opciones = {}) {
  const token = sessionStorage.getItem('aulagest_token')

  const respuesta = await fetch(`/api${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {
        Authorization: `Bearer ${token}`
      } : {}),
      ...opciones.headers
    }
  })

  const datos = await respuesta.json().catch(() => ({}))

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) {
      sessionStorage.removeItem('aulagest_token')
      sessionStorage.removeItem('aulagest_nombre')
      window.location.replace('/login')
    }

    throw new Error(
      datos.error || `Error HTTP ${respuesta.status}`
    )
  }

  return datos
}