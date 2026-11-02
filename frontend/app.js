const $ = id => document.getElementById(id);
let token = sessionStorage.getItem('aulagest_token') || '';
let nombreUsuario = sessionStorage.getItem('aulagest_nombre') || '';
let registrando = false;
let editandoId = null;
let actividades = [];
function mensaje(texto, error = false) { $('mensaje').textContent = texto; $('mensaje').className = error ? 'error' : ''; }
function mostrarPanel() {
  $('acceso').hidden = Boolean(token); $('panel').hidden = !token; $('salir').hidden = !token;
  $('saludo').textContent = `Hola, ${nombreUsuario || 'estudiante'}`;
}
async function api(ruta, opciones = {}) {
  const respuesta = await fetch(`/api${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...opciones.headers }
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) { if (respuesta.status === 401 && token) cerrar(); throw new Error(datos.error || `Error HTTP ${respuesta.status}`); }
  return datos;
}
function limpiarFormulario() { editandoId = null; $('form-actividad').reset(); $('titulo-form').textContent = 'Nueva actividad'; $('guardar').textContent = 'Guardar actividad'; $('cancelar').hidden = true; }
function renderizar() {
  const total = actividades.length, completas = actividades.filter(a => a.completada).length;
  $('total').textContent = total; $('pendientes').textContent = total - completas; $('terminadas').textContent = completas;
  $('sin-tareas').hidden = total > 0;
  const lista = $('lista'); lista.replaceChildren();
  actividades.forEach(a => {
    const item = document.createElement('article'); item.className = `item ${a.completada ? 'done' : ''}`;
    const info = document.createElement('div'); const titulo = document.createElement('strong'); titulo.textContent = a.titulo;
    const materia = document.createElement('small'); materia.textContent = `${a.materia} · ${a.completada ? 'Completada' : 'Pendiente'}`;
    info.append(titulo, materia);
    const acciones = document.createElement('div'); acciones.className = 'acciones';
    [['Cambiar estado','complete'],['Editar','edit'],['Eliminar','delete']].forEach(([texto,accion]) => {
      const b = document.createElement('button'); b.textContent = texto; b.dataset.accion = accion; b.dataset.id = a._id;
      if (accion === 'delete') b.className = 'danger'; if (accion === 'complete') b.className = 'complete'; acciones.append(b);
    });
    item.append(info, acciones); lista.append(item);
  });
}
async function cargar() { actividades = await api('/actividades'); renderizar(); }
function cerrar() { token = ''; nombreUsuario = ''; sessionStorage.removeItem('aulagest_token'); sessionStorage.removeItem('aulagest_nombre'); actividades = []; limpiarFormulario(); mostrarPanel(); }
$('alternar').addEventListener('click', () => { registrando = !registrando; $('nombre-label').hidden = !registrando; $('nombre').required = registrando; $('enviar').textContent = registrando ? 'Crear cuenta' : 'Iniciar sesión'; $('alternar').textContent = registrando ? 'Ya tengo cuenta' : '¿No tienes cuenta? Regístrate'; mensaje(''); });
$('form-acceso').addEventListener('submit', async e => {
  e.preventDefault(); mensaje('');
  const email = $('email').value.trim(), password = $('password').value;
  try {
    if (registrando) {
      await api('/auth/registro', { method:'POST', body:JSON.stringify({ nombre:$('nombre').value.trim(), email, password }) });
    }
    const datos = await api('/auth/login', { method:'POST', body:JSON.stringify({email,password}) });
    token = datos.token; nombreUsuario = datos.nombre; sessionStorage.setItem('aulagest_token',token); sessionStorage.setItem('aulagest_nombre',nombreUsuario);
    mostrarPanel(); await cargar(); mensaje('Sesión iniciada correctamente.');
  } catch (error) { mensaje(error.message,true); }
});
$('salir').addEventListener('click', () => { cerrar(); mensaje('Sesión cerrada.'); });
$('form-actividad').addEventListener('submit', async e => {
  e.preventDefault();
  const titulo = $('titulo').value.trim(), materia = $('materia').value.trim();
  if (titulo.length < 3 || !materia) return mensaje('Completa el título y la materia.',true);
  try {
    const original = actividades.find(a => a._id === editandoId);
    await api(editandoId ? `/actividades/${editandoId}` : '/actividades', { method:editandoId?'PUT':'POST', body:JSON.stringify({ titulo,materia,completada:original?.completada ?? false }) });
    limpiarFormulario(); await cargar(); mensaje('Actividad guardada correctamente.');
  } catch(error) { mensaje(error.message,true); }
});
$('cancelar').addEventListener('click', () => limpiarFormulario());
$('lista').addEventListener('click', async e => {
  const boton = e.target.closest('button[data-accion]'); if (!boton) return;
  const a = actividades.find(x => x._id === boton.dataset.id); if (!a) return;
  if (boton.dataset.accion === 'edit') {
    editandoId = a._id; $('titulo').value = a.titulo; $('materia').value = a.materia;
    $('titulo-form').textContent = 'Editar actividad'; $('guardar').textContent = 'Guardar cambios'; $('cancelar').hidden = false; $('titulo').focus(); return;
  }
  if (boton.dataset.accion === 'delete' && !confirm(`¿Eliminar "${a.titulo}"?`)) return;
  try {
    if (boton.dataset.accion === 'delete') await api(`/actividades/${a._id}`, {method:'DELETE'});
    else await api(`/actividades/${a._id}`, { method:'PUT', body:JSON.stringify({titulo:a.titulo,materia:a.materia,completada:!a.completada}) });
    if (editandoId === a._id) limpiarFormulario(); await cargar(); mensaje('Lista actualizada.');
  } catch(error) { mensaje(error.message,true); }
});
mostrarPanel();
if (token) cargar().catch(error => mensaje(error.message,true));
