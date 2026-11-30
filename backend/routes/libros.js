
const router = require('express').Router();
const auth = require('../middleware/auth');

router.get('/buscar', auth, async (req, res) => {
  try {
    const consulta = req.query.q;

    if (
      typeof consulta !== 'string' ||
      consulta.trim().length < 2 ||
      consulta.length > 100
    ) {
      return res.status(400).json({
        error: 'Ingresa una búsqueda de 2 a 100 caracteres.'
      });
    }

    const parametros = new URLSearchParams({
      q: consulta.trim(),
      limit: '10',
      fields: 'key,title,author_name,first_publish_year,cover_i'
    });

    const respuesta = await fetch(
      `https://openlibrary.org/search.json?${parametros}`,
      {
        signal: AbortSignal.timeout(10000)
      }
    );

    if (!respuesta.ok) {
      return res.status(502).json({
        error: 'El servicio de libros no está disponible.'
      });
    }

    const datos = await respuesta.json();

    if (!Array.isArray(datos.docs)) {
      return res.status(502).json({
        error: 'La API externa devolvió datos incorrectos.'
      });
    }

    const libros = datos.docs.map(libro => ({
      id: libro.key,
      titulo: libro.title || 'Sin título',
      autor: libro.author_name?.join(', ') || 'Desconocido',
      anio: libro.first_publish_year || 'Sin información',
      portada: libro.cover_i
        ? `https://covers.openlibrary.org/b/id/${libro.cover_i}-M.jpg`
        : null,
      enlace: `https://openlibrary.org${libro.key}`
    }));

    return res.json(libros);

  } catch (error) {
    if (
      error.name === 'TimeoutError' ||
      error.name === 'AbortError'
    ) {
      return res.status(504).json({
        error: 'La API externa tardó demasiado en responder.'
      });
    }

    return res.status(502).json({
      error: 'No fue posible consultar los libros.'
    });
  }
});

module.exports = router;
