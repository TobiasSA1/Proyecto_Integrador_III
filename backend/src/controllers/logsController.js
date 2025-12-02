const { Log, Usuario } = require('../models');

// Obtener todos los logs
const obtenerLogs = async (req, res) => {
  try {
    const logs = await Log.findAll({
      include: [{
        model: Usuario,
        as: 'usuario',
        attributes: ['id', 'nombre', 'email']
      }],
      order: [['fecha', 'DESC']],
      limit: 100 // Limitar a los últimos 100 registros
    });

    res.json(logs);
  } catch (error) {
    console.error('Error al obtener logs:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudieron obtener los logs'
    });
  }
};

// Obtener logs por usuario
const obtenerLogsPorUsuario = async (req, res) => {
  try {
    const { usuarioId } = req.params;

    const logs = await Log.findAll({
      where: { usuarioId },
      include: [{
        model: Usuario,
        as: 'usuario',
        attributes: ['id', 'nombre', 'email']
      }],
      order: [['fecha', 'DESC']]
    });

    res.json(logs);
  } catch (error) {
    console.error('Error al obtener logs por usuario:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudieron obtener los logs del usuario'
    });
  }
};

// Crear un nuevo log
const crearLog = async (req, res) => {
  try {
    const { usuarioId, accion, detalles } = req.body;

    const nuevoLog = await Log.create({
      usuarioId,
      accion,
      detalles,
      fecha: new Date(),
      ip: req.ip
    });

    res.status(201).json({
      mensaje: 'Log creado exitosamente',
      log: nuevoLog
    });
  } catch (error) {
    console.error('Error al crear log:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo crear el log'
    });
  }
};

module.exports = {
  obtenerLogs,
  obtenerLogsPorUsuario,
  crearLog
};
