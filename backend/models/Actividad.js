const mongoose = require('mongoose');
const actividadSchema = new mongoose.Schema({
  titulo: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
  materia: { type: String, required: true, trim: true, maxlength: 80 },
  completada: { type: Boolean, default: false },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
}, { timestamps: true });
module.exports = mongoose.model('Actividad', actividadSchema);
