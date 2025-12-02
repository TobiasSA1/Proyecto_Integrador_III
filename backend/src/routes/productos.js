const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productosController');
const { uploadProducto, manejarErrorUpload } = require('../middlewares/upload');
const {
  validarProducto,
  validarProductoActualizacion,
  validarPaginacion,
  validarId
} = require('../middlewares/validaciones');

// Rutas públicas (para el frontend del cliente)
router.get('/', validarPaginacion, productosController.obtenerProductos);
router.get('/:id', validarId, productosController.obtenerProductoPorId);

// Rutas para administradores (API)
router.post(
  '/',
  uploadProducto,
  manejarErrorUpload,
  validarProducto,
  productosController.crearProducto
);

router.put(
  '/:id',
  uploadProducto,
  manejarErrorUpload,
  validarProductoActualizacion,
  productosController.actualizarProducto
);

router.delete('/:id', validarId, productosController.eliminarProducto);
router.patch('/:id/activar', validarId, productosController.activarProducto);

module.exports = router;
