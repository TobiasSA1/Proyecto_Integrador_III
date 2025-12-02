const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { uploadProducto, manejarErrorUpload } = require('../middlewares/upload');

// Middleware simple de autenticación para vistas
const verificarSesion = (req, res, next) => {
  if (req.session && req.session.usuario) {
    return next();
  }
  res.redirect('/admin/login');
};

// Login
router.get('/login', adminController.mostrarLogin);
router.post('/login', adminController.procesarLogin);

// Logout
router.get('/logout', adminController.logout);

// Dashboard (requiere autenticación)
router.get('/dashboard', verificarSesion, adminController.mostrarDashboard);

// Formularios de productos
router.get('/productos/nuevo', verificarSesion, adminController.mostrarFormularioAlta);
router.get('/productos/editar/:id', verificarSesion, adminController.mostrarFormularioEdicion);

// Procesamiento de formularios
router.post(
  '/productos',
  verificarSesion,
  uploadProducto,
  manejarErrorUpload,
  adminController.procesarAlta
);

router.post(
  '/productos/editar/:id',
  verificarSesion,
  uploadProducto,
  manejarErrorUpload,
  adminController.procesarEdicion
);

// Activar/Desactivar productos
router.post('/productos/desactivar/:id', verificarSesion, adminController.desactivarProducto);
router.post('/productos/activar/:id', verificarSesion, adminController.activarProducto);

// Registros y estadísticas
router.get('/registros', verificarSesion, adminController.mostrarRegistros);

// Descargar Excel
router.get('/descargar/ventas', verificarSesion, adminController.descargarExcelVentas);
router.get('/descargar/encuestas', verificarSesion, adminController.descargarExcelEncuestas);

module.exports = router;
