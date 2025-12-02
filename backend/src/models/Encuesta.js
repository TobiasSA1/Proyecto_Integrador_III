const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Encuesta = sequelize.define('Encuesta', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  opinion: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Textarea con la opinión del consumidor'
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  acepta_terminos: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Checkbox de aceptación'
  },
  puntuacion: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 10
    },
    comment: 'Slider de puntuación del servicio'
  },
  imagen: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Imagen subida por el usuario'
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'encuestas',
  timestamps: true
});

module.exports = Encuesta;
