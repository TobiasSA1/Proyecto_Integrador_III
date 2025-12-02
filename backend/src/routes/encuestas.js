const express = require('express');
const router = express.Router();
const encuestasController = require('../controllers/encuestasController');
const { uploadEncuesta, manejarErrorUpload } = require('../middlewares/upload');
const { validarEncuesta, validarId } = require('../middlewares/validaciones');

// Crear una nueva encuesta
router.post(
  '/',
  uploadEncuesta,
  manejarErrorUpload,
  validarEncuesta,
  encuestasController.crearEncuesta
);

// Obtener todas las encuestas
router.get('/', encuestasController.obtenerEncuestas);

// Obtener una encuesta por ID
router.get('/:id', validarId, encuestasController.obtenerEncuestaPorId);

// Obtener estadísticas de encuestas
router.get('/estadisticas/datos', encuestasController.obtenerEstadisticasEncuestas);

module.exports = router;
