// ==========================================
// CONFIGURACIÓN DE LA BASE DE DATOS
// ==========================================
// Este archivo configura la conexión a la base de datos usando Sequelize ORM
// ORM = Object-Relational Mapping (mapea objetos de JavaScript a tablas SQL)

const { Sequelize } = require('sequelize'); // Importar Sequelize
const path = require('path');               // Para manejar rutas de archivos

// ==========================================
// CREACIÓN DE LA INSTANCIA DE SEQUELIZE
// ==========================================
// Sequelize es un ORM que nos permite trabajar con bases de datos relacionales
// usando JavaScript en lugar de escribir SQL directamente

const sequelize = new Sequelize({
  // OPCIÓN: dialect
  // Define qué tipo de base de datos vamos a usar
  // Opciones: 'mysql', 'postgres', 'sqlite', 'mariadb', 'mssql'
  // Usamos SQLite porque es simple, no requiere servidor, y el archivo .sqlite es portable
  dialect: 'sqlite',

  // OPCIÓN: storage
  // Ruta donde se guardará el archivo de la base de datos SQLite
  // __dirname es la carpeta actual (src/config)
  // Subimos 2 niveles (../../) para llegar a la raíz del backend
  // El archivo se llamará "database.sqlite"
  storage: path.join(__dirname, '../../database.sqlite'),

  // OPCIÓN: logging
  // Si es false: No muestra las queries SQL en la consola
  // Si es console.log: Muestra todas las queries ejecutadas (útil para debugging)
  // Cambiar a console.log si necesitas ver qué queries se están ejecutando
  logging: false,

  // OPCIÓN: define
  // Configuraciones por defecto para todos los modelos
  define: {
    // timestamps: true
    // Agrega automáticamente campos 'createdAt' y 'updatedAt' a todas las tablas
    // Muy útil para saber cuándo se creó/modificó cada registro
    timestamps: true,

    // underscored: false
    // Si es true: convierte nombres camelCase a snake_case en la BD
    // Ejemplo: createdAt → created_at
    // Lo dejamos en false para mantener camelCase
    underscored: false
  }
});

// ==========================================
// FUNCIÓN PARA PROBAR LA CONEXIÓN
// ==========================================
/**
 * testConnection
 *
 * Propósito: Verificar que la conexión a la base de datos funciona correctamente
 *
 * ¿Cuándo se usa?
 * - Al iniciar el servidor (en app.js)
 * - Para debugging cuando hay problemas de conexión
 *
 * @returns {Promise<boolean>} - true si conectó correctamente, false si falló
 *
 * ¿Cómo funciona?
 * - sequelize.authenticate() intenta ejecutar una query simple en la BD
 * - Si funciona → la conexión está OK
 * - Si falla → hay un problema (archivo no existe, permisos, etc.)
 */
const testConnection = async () => {
  try {
    // Intentar autenticar (probar la conexión)
    await sequelize.authenticate();

    // Si llegamos aquí, la conexión fue exitosa
    console.log('✓ Conexión a la base de datos establecida correctamente');
    return true;
  } catch (error) {
    // Si hubo un error, mostrarlo en consola
    console.error('✗ Error al conectar a la base de datos:', error);
    return false;
  }
};

// Exportar la instancia de sequelize y la función de prueba
// Otros archivos importarán estos para:
// - sequelize: crear modelos, hacer queries directas
// - testConnection: verificar que la BD funciona
module.exports = { sequelize, testConnection };
