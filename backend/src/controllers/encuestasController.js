const { Encuesta } = require('../models');

// Crear una nueva encuesta
const crearEncuesta = async (req, res) => {
  try {
    const { opinion, email, acepta_terminos, puntuacion } = req.body;
    const imagen = req.file ? `/uploads/${req.file.filename}` : null;

    const nuevaEncuesta = await Encuesta.create({
      opinion,
      email,
      acepta_terminos,
      puntuacion,
      imagen,
      fecha: new Date()
    });

    res.status(201).json({
      mensaje: 'Encuesta enviada exitosamente',
      encuesta: nuevaEncuesta
    });
  } catch (error) {
    console.error('Error al crear encuesta:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo crear la encuesta'
    });
  }
};

// Obtener todas las encuestas
const obtenerEncuestas = async (req, res) => {
  try {
    const encuestas = await Encuesta.findAll({
      order: [['fecha', 'DESC']]
    });

    res.json(encuestas);
  } catch (error) {
    console.error('Error al obtener encuestas:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudieron obtener las encuestas'
    });
  }
};

// Obtener una encuesta por ID
const obtenerEncuestaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const encuesta = await Encuesta.findByPk(id);

    if (!encuesta) {
      return res.status(404).json({
        error: 'No encontrado',
        mensaje: 'Encuesta no encontrada'
      });
    }

    res.json(encuesta);
  } catch (error) {
    console.error('Error al obtener encuesta:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo obtener la encuesta'
    });
  }
};

// Obtener estadísticas de encuestas
const obtenerEstadisticasEncuestas = async (req, res) => {
  try {
    const { sequelize } = require('../config/database');

    const estadisticas = await Encuesta.findOne({
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalEncuestas'],
        [sequelize.fn('AVG', sequelize.col('puntuacion')), 'puntuacionPromedio'],
        [sequelize.fn('MAX', sequelize.col('puntuacion')), 'puntuacionMaxima'],
        [sequelize.fn('MIN', sequelize.col('puntuacion')), 'puntuacionMinima']
      ]
    });

    // Distribución de puntuaciones
    const distribucion = await sequelize.query(`
      SELECT
        puntuacion,
        COUNT(*) as cantidad
      FROM encuestas
      GROUP BY puntuacion
      ORDER BY puntuacion DESC
    `, { type: sequelize.QueryTypes.SELECT });

    res.json({
      estadisticas,
      distribucion
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de encuestas:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudieron obtener las estadísticas'
    });
  }
};

module.exports = {
  crearEncuesta,
  obtenerEncuestas,
  obtenerEncuestaPorId,
  obtenerEstadisticasEncuestas
};
