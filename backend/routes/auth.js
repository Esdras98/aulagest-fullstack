
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const emailValido = email =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

router.post('/registro', async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;

    if (
      typeof nombre !== 'string' ||
      !nombre.trim() ||
      nombre.length > 80 ||
      typeof email !== 'string' ||
      !emailValido(email) ||
      email.length > 254 ||
      typeof password !== 'string' ||
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        error: 'Ingresa nombre, correo válido y contraseña de mínimo 8 caracteres y máximo 72 bytes.'
      });
    }

    const existe = await User.exists({
      email: email.toLowerCase().trim()
    });

    if (existe) {
      return res.status(409).json({
        error: 'Este correo ya está registrado.'
      });
    }

    const usuario = await User.create({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 12),
      rol: 'estudiante'
    });

    return res.status(201).json({
      mensaje: 'Cuenta creada.',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        rol: usuario.rol
      }
    });

  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({
        error: 'Este correo ya está registrado.'
      });
    }

    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        error: 'Faltan credenciales.'
      });
    }

    const usuario = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (
      !usuario ||
      !(await bcrypt.compare(password, usuario.password))
    ) {
      return res.status(401).json({
        error: 'Credenciales incorrectas.'
      });
    }

    const token = jwt.sign(
      { id: usuario.id },
      process.env.JWT_SECRET,
      {
        expiresIn: '2h',
        algorithm: 'HS256'
      }
    );

    return res.json({
      token,
      nombre: usuario.nombre,
      rol: usuario.rol || 'estudiante'
    });

  } catch (e) {
    next(e);
  }
});

router.get('/perfil', auth, async (req, res, next) => {
  try {
    const usuario = await User.findById(req.usuarioId)
      .select('nombre email rol');

    if (!usuario) {
      return res.status(401).json({
        error: 'Usuario no encontrado.'
      });
    }

    res.json({
      _id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol || 'estudiante'
    });

  } catch (e) {
    next(e);
  }
});

module.exports = router;
