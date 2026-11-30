
const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ')
    ? header.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      error: 'Debes iniciar sesión.'
    });
  }

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });
  } catch (_) {
    return res.status(401).json({
      error: 'Sesión inválida o vencida.'
    });
  }

  try {
    const usuario = await User.findById(payload.id)
      .select('nombre email rol');

    if (!usuario) {
      return res.status(401).json({
        error: 'Usuario no encontrado.'
      });
    }

    req.usuarioId = usuario.id;
    req.usuarioRol = usuario.rol || 'estudiante';

    next();
  } catch (e) {
    next(e);
  }
};
