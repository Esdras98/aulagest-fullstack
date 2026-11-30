
const router = require('express').Router();
const mongoose = require('mongoose');
const Actividad = require('../models/Actividad');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');

router.use(auth);

// Validación de actividades
const validar = datos =>
  datos &&
  typeof datos.titulo === 'string' &&
  datos.titulo.trim().length >= 3 &&
  datos.titulo.length <= 120 &&
  typeof datos.materia === 'string' &&
  datos.materia.trim().length >= 1 &&
  datos.materia.length <= 80 &&
  (
    datos.completada === undefined ||
    typeof datos.completada === 'boolean'
  );

// Permisos según el rol del usuario
const permisos = req =>
  req.usuarioRol === 'administrador'
    ? {}
    : { usuario: req.usuarioId };

// Consultar todas las actividades como administrador
router.get('/admin/todas', roles('administrador'), async (req, res, next) => {
  try {
    const actividades = await Actividad.find()
      .populate('usuario', 'nombre email')
      .sort({ createdAt: -1 });

    res.json(actividades);
  } catch (e) {
    next(e);
  }
});

// Consultar actividades propias y aplicar filtros
router.get('/', async (req, res, next) => {
  try {
    const filtro = { usuario: req.usuarioId };

    if (req.query.estado === 'completadas') {
      filtro.completada = true;
    }

    if (req.query.estado === 'pendientes') {
      filtro.completada = false;
    }

    if (
      typeof req.query.materia === 'string' &&
      req.query.materia.trim()
    ) {
      filtro.materia = req.query.materia.trim();
    }

    const actividades = await Actividad.find(filtro)
      .sort({ createdAt: -1 });

    res.json(actividades);
  } catch (e) {
    next(e);
  }
});

// Crear actividad
router.post('/', async (req, res, next) => {
  try {
    if (!validar(req.body)) {
      return res.status(400).json({
        error: 'Ingresa un título y una materia válidos.'
      });
    }

    const actividad = await Actividad.create({
      titulo: req.body.titulo.trim(),
      materia: req.body.materia.trim(),
      completada: req.body.completada ?? false,
      usuario: req.usuarioId
    });

    res.status(201).json(actividad);
  } catch (e) {
    next(e);
  }
});

// Actualizar actividad
router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'ID inválido.'
      });
    }

    if (!validar(req.body)) {
      return res.status(400).json({
        error: 'Datos de actividad inválidos.'
      });
    }

    const actividad = await Actividad.findOneAndUpdate(
      {
        _id: req.params.id,
        ...permisos(req)
      },
      {
        titulo: req.body.titulo.trim(),
        materia: req.body.materia.trim(),
        completada: req.body.completada ?? false
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!actividad) {
      return res.status(404).json({
        error: 'Actividad no encontrada.'
      });
    }

    res.json(actividad);
  } catch (e) {
    next(e);
  }
});

// Eliminar actividad
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'ID inválido.'
      });
    }

    const actividad = await Actividad.findOneAndDelete({
      _id: req.params.id,
      ...permisos(req)
    });

    if (!actividad) {
      return res.status(404).json({
        error: 'Actividad no encontrada.'
      });
    }

    res.json({
      mensaje: 'Actividad eliminada.'
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
