const router = require('express').Router();
const mongoose = require('mongoose');
const Actividad = require('../models/Actividad');
const auth = require('../middleware/auth');
router.use(auth);
const validar = datos => typeof datos.titulo === 'string' && datos.titulo.trim().length >= 3 && datos.titulo.length <= 120 && typeof datos.materia === 'string' && datos.materia.trim().length >= 1 && datos.materia.length <= 80 && (datos.completada === undefined || typeof datos.completada === 'boolean');
router.get('/', async (req, res, next) => {
  try { res.json(await Actividad.find({ usuario: req.usuarioId }).sort({ createdAt: -1 })); } catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    if (!validar(req.body)) return res.status(400).json({ error: 'Título (3-120) y materia (1-80) son obligatorios.' });
    const actividad = await Actividad.create({ titulo: req.body.titulo.trim(), materia: req.body.materia.trim(), completada: req.body.completada ?? false, usuario: req.usuarioId });
    res.status(201).json(actividad);
  } catch (e) { next(e); }
});
router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'ID inválido.' });
    if (!validar(req.body)) return res.status(400).json({ error: 'Datos de actividad inválidos.' });
    const actividad = await Actividad.findOneAndUpdate({ _id: req.params.id, usuario: req.usuarioId }, { titulo: req.body.titulo.trim(), materia: req.body.materia.trim(), completada: req.body.completada ?? false }, { new: true, runValidators: true });
    if (!actividad) return res.status(404).json({ error: 'Actividad no encontrada.' });
    res.json(actividad);
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'ID inválido.' });
    const actividad = await Actividad.findOneAndDelete({ _id: req.params.id, usuario: req.usuarioId });
    if (!actividad) return res.status(404).json({ error: 'Actividad no encontrada.' });
    res.json({ mensaje: 'Actividad eliminada.' });
  } catch (e) { next(e); }
});
module.exports = router;
