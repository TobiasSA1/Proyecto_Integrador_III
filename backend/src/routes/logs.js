const express = require('express');
const router = express.Router();
const logsController = require('../controllers/logsController');
const { validarId } = require('../middlewares/validaciones');

// Obtener todos los logs
router.get('/', logsController.obtenerLogs);

// Obtener logs por usuario
router.get('/usuario/:usuarioId', validarId, logsController.obtenerLogsPorUsuario);

// Crear un nuevo log
router.post('/', logsController.crearLog);

module.exports = router;
