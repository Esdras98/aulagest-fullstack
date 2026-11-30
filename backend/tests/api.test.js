const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../models/User');
jest.mock('../models/Actividad');

const User = require('../models/User');
const Actividad = require('../models/Actividad');
const app = require('../server');

const usuarioId = '507f1f77bcf86cd799439011';
const actividadId = '507f1f77bcf86cd799439012';

let token;

beforeAll(() => {
  process.env.JWT_SECRET =
    'clave_exclusiva_para_pruebas_automatizadas';

  token = jwt.sign(
    { id: usuarioId },
    process.env.JWT_SECRET,
    { expiresIn: '1h', algorithm: 'HS256' }
  );
});

beforeEach(() => {
  jest.resetAllMocks();

  User.findById.mockReturnValue({
    select: jest.fn().mockResolvedValue({
      id: usuarioId,
      nombre: 'Estudiante de prueba',
      rol: 'estudiante'
    })
  });
});

describe('Disponibilidad del servidor', () => {

  test('Servidor disponible', async () => {
    const respuesta = await request(app)
      .get('/api/salud');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.estado).toBe('ok');
  });

  test('Ruta inexistente', async () => {
    const respuesta = await request(app)
      .get('/api/inexistente');

    expect(respuesta.status).toBe(404);
  });

});

describe('Autenticacion y seguridad', () => {

  test('Rechazar acceso sin token', async () => {
    const respuesta = await request(app)
      .get('/api/actividades');

    expect(respuesta.status).toBe(401);
  });

  test('Rechazar token invalido', async () => {
    const respuesta = await request(app)
      .get('/api/actividades')
      .set('Authorization', 'Bearer token_invalido');

    expect(respuesta.status).toBe(401);
  });

  test('Rechazar acceso administrativo de estudiante', async () => {
    const respuesta = await request(app)
      .get('/api/actividades/admin/todas')
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(403);
  });

  test('Permitir acceso administrativo autorizado', async () => {

    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        id: usuarioId,
        rol: 'administrador'
      })
    });

    Actividad.find.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        sort: jest.fn().mockResolvedValue([])
      })
    });

    const respuesta = await request(app)
      .get('/api/actividades/admin/todas')
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(200);
  });

});

describe('Operaciones CRUD', () => {

  test('Crear actividad', async () => {

    Actividad.create.mockResolvedValue({
      _id: actividadId,
      titulo: 'Proyecto final',
      materia: 'Full Stack',
      completada: false
    });

    const respuesta = await request(app)
      .post('/api/actividades')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Proyecto final',
        materia: 'Full Stack'
      });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.titulo).toBe('Proyecto final');
  });

  test('Consultar actividades', async () => {

    Actividad.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([
        {
          _id: actividadId,
          titulo: 'Proyecto final'
        }
      ])
    });

    const respuesta = await request(app)
      .get('/api/actividades')
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.length).toBe(1);

    expect(Actividad.find).toHaveBeenCalledWith({
      usuario: usuarioId
    });
  });

  test('Actualizar actividad', async () => {

    Actividad.findOneAndUpdate.mockResolvedValue({
      _id: actividadId,
      titulo: 'Proyecto actualizado',
      materia: 'Full Stack',
      completada: true
    });

    const respuesta = await request(app)
      .put(`/api/actividades/${actividadId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Proyecto actualizado',
        materia: 'Full Stack',
        completada: true
      });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.completada).toBe(true);
  });

  test('Eliminar actividad', async () => {

    Actividad.findOneAndDelete.mockResolvedValue({
      _id: actividadId
    });

    const respuesta = await request(app)
      .delete(`/api/actividades/${actividadId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(200);
  });

  test('Rechazar datos invalidos', async () => {

    const respuesta = await request(app)
      .post('/api/actividades')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: '',
        materia: ''
      });

    expect(respuesta.status).toBe(400);
    expect(Actividad.create).not.toHaveBeenCalled();
  });

  test('Impedir eliminar actividades ajenas', async () => {

    Actividad.findOneAndDelete.mockResolvedValue(null);

    const respuesta = await request(app)
      .delete(`/api/actividades/${actividadId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(404);

    expect(Actividad.findOneAndDelete)
      .toHaveBeenCalledWith({
        _id: actividadId,
        usuario: usuarioId
      });
  });

});

describe('API externa Open Library', () => {

  const fetchOriginal = global.fetch;

  afterEach(() => {
    global.fetch = fetchOriginal;
  });

  test('Rechazar busqueda invalida', async () => {

    const respuesta = await request(app)
      .get('/api/libros/buscar?q=a')
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(400);
  });

  test('Consultar libros correctamente', async () => {

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        docs: [
          {
            key: '/works/OL123W',
            title: 'JavaScript',
            author_name: ['Autor de prueba'],
            first_publish_year: 2020
          }
        ]
      })
    });

    const respuesta = await request(app)
      .get('/api/libros/buscar?q=JavaScript')
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body[0].titulo).toBe('JavaScript');
  });

  test('Controlar errores de conexion externa', async () => {

    global.fetch = jest.fn().mockRejectedValue(
      new Error('Error de conexion')
    );

    const respuesta = await request(app)
      .get('/api/libros/buscar?q=JavaScript')
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(502);
  });

});