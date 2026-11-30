const roles = require('../middleware/roles');

describe('Pruebas unitarias del middleware de roles', () => {

  let req;
  let res;
  let next;

  beforeEach(() => {

    req = {};

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    next = jest.fn();
  });

  test('Rechazar usuario no autenticado', () => {

    roles('administrador')(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('Rechazar estudiante sin permisos', () => {

    req.usuarioId = '123';
    req.usuarioRol = 'estudiante';

    roles('administrador')(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test('Permitir acceso al administrador', () => {

    req.usuarioId = '123';
    req.usuarioRol = 'administrador';

    roles('administrador')(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

});