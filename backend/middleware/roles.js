
module.exports = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuarioId) {
      return res.status(401).json({
        error: 'Debes iniciar sesión.'
      });
    }

    if (!rolesPermitidos.includes(req.usuarioRol)) {
      return res.status(403).json({
        error: 'No tienes permisos para realizar esta operación.'
      });
    }

    next();
  };
};
