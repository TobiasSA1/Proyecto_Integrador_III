const express = require('express');
const router = express.Router();
const ventasController = require('../controllers/ventasController');
const { validarVenta, validarId } = require('../middlewares/validaciones');

// Crear una nueva venta
router.post('/', validarVenta, ventasController.crearVenta);

// Obtener todas las ventas
router.get('/', ventasController.obtenerVentas);

// Obtener una venta por ID
router.get('/:id', validarId, ventasController.obtenerVentaPorId);

// Obtener estadísticas de ventas
router.get('/estadisticas/datos', ventasController.obtenerEstadisticas);

module.exports = router;
