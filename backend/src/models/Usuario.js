// ==========================================
// MODELO: USUARIO
// ==========================================
// Este archivo define el modelo de Usuario para la base de datos.
// Los usuarios son los administradores que pueden acceder al panel de administración.

// Importaciones necesarias
const { DataTypes } = require('sequelize');        // Tipos de datos de Sequelize
const { sequelize } = require('../config/database'); // Instancia de Sequelize configurada
const bcrypt = require('bcryptjs');                  // Librería para encriptar contraseñas

// ==========================================
// DEFINICIÓN DEL MODELO
// ==========================================
// sequelize.define() crea un modelo que representa una tabla en la base de datos
const Usuario = sequelize.define('Usuario', {
  // CAMPO: id
  // Identificador único del usuario (clave primaria)
  id: {
    type: DataTypes.INTEGER,      // Tipo: número entero
    primaryKey: true,              // Es la clave primaria de la tabla
    autoIncrement: true            // Se incrementa automáticamente con cada nuevo usuario
  },

  // CAMPO: nombre
  // Nombre completo del usuario administrador
  nombre: {
    type: DataTypes.STRING,        // Tipo: texto (varchar en SQL)
    allowNull: false               // NO puede ser nulo (campo obligatorio)
  },

  // CAMPO: email
  // Correo electrónico del usuario (usado para login)
  email: {
    type: DataTypes.STRING,        // Tipo: texto
    allowNull: false,              // NO puede ser nulo
    unique: true,                  // Debe ser único (no puede haber dos usuarios con el mismo email)
    validate: {
      isEmail: true                // Validación: debe ser un email válido (formato: usuario@dominio.com)
    }
  },

  // CAMPO: password
  // Contraseña del usuario (se guarda encriptada, NUNCA en texto plano)
  password: {
    type: DataTypes.STRING,        // Tipo: texto (guardará el hash encriptado)
    allowNull: false               // NO puede ser nulo
  },

  // CAMPO: rol
  // Rol del usuario en el sistema (ej: 'admin', 'superadmin')
  rol: {
    type: DataTypes.STRING,        // Tipo: texto
    defaultValue: 'admin'          // Valor por defecto: 'admin'
  }
}, {
  // OPCIONES DEL MODELO
  tableName: 'usuarios',           // Nombre de la tabla en la base de datos
  timestamps: true                 // Agrega automáticamente campos 'createdAt' y 'updatedAt'
});

// ==========================================
// HOOKS DE SEQUELIZE
// ==========================================
// Los hooks son funciones que se ejecutan automáticamente en ciertos momentos
// del ciclo de vida de un modelo (antes/después de crear, actualizar, eliminar, etc.)

/**
 * HOOK: beforeCreate
 * Se ejecuta ANTES de crear un nuevo usuario en la base de datos
 *
 * Propósito: Encriptar la contraseña antes de guardarla
 *
 * ¿Por qué encriptar?
 * - NUNCA se deben guardar contraseñas en texto plano por seguridad
 * - Si alguien accede a la base de datos, no podrá ver las contraseñas reales
 * - bcrypt es un algoritmo de encriptación unidireccional (no se puede desencriptar)
 */
Usuario.beforeCreate(async (usuario) => {
  // Verificar que existe una contraseña
  if (usuario.password) {
    // PASO 1: Generar un "salt" (sal)
    // El salt es un dato aleatorio que se agrega a la contraseña antes de encriptarla
    // Esto hace que dos contraseñas iguales generen hashes diferentes
    // El número 10 indica el "costo" del algoritmo (mayor = más seguro pero más lento)
    const salt = await bcrypt.genSalt(10);

    // PASO 2: Encriptar la contraseña con el salt
    // bcrypt.hash() toma la contraseña original y genera un hash encriptado
    // Ejemplo: "admin123" → "$2a$10$N9qo8uL..."
    usuario.password = await bcrypt.hash(usuario.password, salt);
  }
});

/**
 * HOOK: beforeUpdate
 * Se ejecuta ANTES de actualizar un usuario existente
 *
 * Propósito: Re-encriptar la contraseña si fue modificada
 *
 * IMPORTANTE: Solo encripta si la contraseña cambió
 * Si el usuario solo actualiza su nombre o email, no se vuelve a encriptar la contraseña
 */
Usuario.beforeUpdate(async (usuario) => {
  // usuario.changed('password') verifica si el campo password fue modificado
  if (usuario.changed('password')) {
    // Mismo proceso de encriptación que en beforeCreate
    const salt = await bcrypt.genSalt(10);
    usuario.password = await bcrypt.hash(usuario.password, salt);
  }
});

// ==========================================
// MÉTODOS PERSONALIZADOS DEL MODELO
// ==========================================

/**
 * MÉTODO: compararPassword
 *
 * Propósito: Verificar si una contraseña ingresada es correcta
 *
 * Uso: Durante el login, para verificar que la contraseña ingresada
 *      coincide con la contraseña encriptada guardada en la BD
 *
 * @param {string} passwordIngresado - La contraseña en texto plano que ingresó el usuario
 * @returns {Promise<boolean>} - true si coincide, false si no
 *
 * Ejemplo de uso:
 *   const usuario = await Usuario.findOne({ where: { email: 'admin@ejemplo.com' } });
 *   const esValida = await usuario.compararPassword('admin123');
 *   if (esValida) {
 *     // Login exitoso
 *   }
 *
 * ¿Cómo funciona?
 * - NO se puede "desencriptar" el hash guardado en la BD
 * - bcrypt.compare() encripta el password ingresado con el mismo salt
 *   y compara ambos hashes
 * - Si coinciden, la contraseña es correcta
 */
Usuario.prototype.compararPassword = async function(passwordIngresado) {
  // bcrypt.compare() hace la comparación de forma segura
  // Retorna true o false
  return await bcrypt.compare(passwordIngresado, this.password);
};

// Exportar el modelo para usarlo en otros archivos
module.exports = Usuario;
