const { sequelize } = require('../config/database');
const Usuario = require('./Usuario');
const Producto = require('./Producto');
const Venta = require('./Venta');
const VentaProducto = require('./VentaProducto');
const Encuesta = require('./Encuesta');
const Log = require('./Log');

// Relaciones

// Relación Venta - Producto (Muchos a Muchos a través de VentaProducto)
Venta.belongsToMany(Producto, {
  through: VentaProducto,
  foreignKey: 'ventaId',
  otherKey: 'productoId',
  as: 'productos'
});

Producto.belongsToMany(Venta, {
  through: VentaProducto,
  foreignKey: 'productoId',
  otherKey: 'ventaId',
  as: 'ventas'
});

// Relación directa con la tabla intermedia
Venta.hasMany(VentaProducto, { foreignKey: 'ventaId', as: 'detalles' });
VentaProducto.belongsTo(Venta, { foreignKey: 'ventaId' });

Producto.hasMany(VentaProducto, { foreignKey: 'productoId' });
VentaProducto.belongsTo(Producto, { foreignKey: 'productoId' });

// Relación Usuario - Log
Usuario.hasMany(Log, { foreignKey: 'usuarioId', as: 'logs' });
Log.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

// Sincronización de la base de datos
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force, alter: !force });
    console.log(`✓ Base de datos sincronizada ${force ? '(forzada)' : ''}`);
  } catch (error) {
    console.error('✗ Error al sincronizar la base de datos:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  Usuario,
  Producto,
  Venta,
  VentaProducto,
  Encuesta,
  Log,
  syncDatabase
};
