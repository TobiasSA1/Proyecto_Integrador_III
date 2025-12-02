const { Usuario, Log } = require('../models');

// Crear un nuevo usuario (administrador)
const crearUsuario = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    // Verificar si ya existe un usuario con ese email
    const usuarioExistente = await Usuario.findOne({ where: { email } });

    if (usuarioExistente) {
      return res.status(400).json({
        error: 'Email en uso',
        mensaje: 'Ya existe un usuario con ese email'
      });
    }

    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      password,
      rol: 'admin'
    });

    // No devolver la contraseña
    const usuarioSinPassword = {
      id: nuevoUsuario.id,
      nombre: nuevoUsuario.nombre,
      email: nuevoUsuario.email,
      rol: nuevoUsuario.rol,
      createdAt: nuevoUsuario.createdAt
    };

    res.status(201).json({
      mensaje: 'Usuario creado exitosamente',
      usuario: usuarioSinPassword
    });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo crear el usuario'
    });
  }
};

// Login de usuario
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
        mensaje: 'Email o contraseña incorrectos'
      });
    }

    const passwordValida = await usuario.compararPassword(password);

    if (!passwordValida) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
        mensaje: 'Email o contraseña incorrectos'
      });
    }

    // Registrar el login en los logs
    await Log.create({
      usuarioId: usuario.id,
      accion: 'LOGIN',
      detalles: `Usuario ${usuario.nombre} inició sesión`,
      fecha: new Date(),
      ip: req.ip
    });

    const usuarioSinPassword = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    };

    res.json({
      mensaje: 'Login exitoso',
      usuario: usuarioSinPassword
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo realizar el login'
    });
  }
};

// Obtener todos los usuarios
const obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });

    res.json(usuarios);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudieron obtener los usuarios'
    });
  }
};

module.exports = {
  crearUsuario,
  login,
  obtenerUsuarios
};
