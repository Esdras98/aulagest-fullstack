module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(error);
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ error: 'Los datos enviados no son válidos.' });
  }
  if (error.code === 11000) return res.status(409).json({ error: 'El correo ya está registrado.' });
  res.status(500).json({ error: 'Ocurrió un error en el servidor.' });
};
