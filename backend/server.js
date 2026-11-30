
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const actividadRoutes = require('./routes/actividades');
const librosRoutes = require('./routes/libros');
const errores = require('./middleware/errores');

const app = express();
const port = process.env.PORT || 3000;

app.disable('x-powered-by');

app.use(cors());
app.use(express.json({ limit: '16kb' }));
const frontendPath = path.join(
  __dirname, '../frontend-react/dist'
);

app.use(express.static(frontendPath));

app.get('/api/salud', (req, res) => {
  res.json({
    estado: 'ok',
    aplicacion: 'AulaGest'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/actividades', actividadRoutes);
app.use('/api/libros', librosRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada.'
  });
});
app.get('/{*ruta}', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});
app.use(errores);

async function iniciar() {
  if (
    !process.env.MONGODB_URI ||
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32
  ) {
    throw new Error(
      'Configura MONGODB_URI y JWT_SECRET en .env'
    );
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 12000
  });

  console.log('MongoDB conectado');

  app.listen(port, '0.0.0.0', () => {
    console.log(
      `AulaGest disponible en http://localhost:${port}`
    );
  });
}

if (require.main === module) {
  iniciar().catch(error => {
    console.error('Error al iniciar:', error.message);
    process.exit(1);
  });
}

module.exports = app;