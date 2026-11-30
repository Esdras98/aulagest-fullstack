
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  rol: {
    type: String,
    enum: ['estudiante', 'administrador'],
    default: 'estudiante',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
