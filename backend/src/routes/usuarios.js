const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const { validarUsuario, validarLogin } = require('../middlewares/validaciones');

// Crear un nuevo usuario (administrador)
router.post('/', validarUsuario, usuariosController.crearUsuario);

// Login
router.post('/login', validarLogin, usuariosController.login);

// Obtener todos los usuarios
router.get('/', usuariosController.obtenerUsuarios);

module.exports = router;
