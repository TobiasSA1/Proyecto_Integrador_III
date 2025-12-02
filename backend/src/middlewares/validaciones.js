const { body, param, query, validationResult } = require('express-validator');

// Middleware para manejar errores de validación
const manejarErrores = (req, res, next) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({
      error: 'Errores de validación',
      detalles: errores.array()
    });
  }
  next();
};

// Validaciones para Producto
const validarProducto = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('La descripción no puede superar 500 caracteres'),
  body('precio')
    .notEmpty().withMessage('El precio es obligatorio')
    .isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
  body('tipo')
    .notEmpty().withMessage('El tipo es obligatorio')
    .isIn(['tipo1', 'tipo2']).withMessage('El tipo debe ser tipo1 o tipo2'),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('El stock debe ser un número entero positivo'),
  manejarErrores
];

const validarProductoActualizacion = [
  param('id').isInt({ min: 1 }).withMessage('ID de producto inválido'),
  body('nombre')
    .optional()
    .trim()
    .notEmpty().withMessage('El nombre no puede estar vacío')
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('La descripción no puede superar 500 caracteres'),
  body('precio')
    .optional()
    .isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
  body('tipo')
    .optional()
    .isIn(['tipo1', 'tipo2']).withMessage('El tipo debe ser tipo1 o tipo2'),
  body('activo')
    .optional()
    .isBoolean().withMessage('El campo activo debe ser booleano'),
  manejarErrores
];

// Validaciones para Venta
const validarVenta = [
  body('nombreCliente')
    .trim()
    .notEmpty().withMessage('El nombre del cliente es obligatorio')
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('productos')
    .isArray({ min: 1 }).withMessage('Debe incluir al menos un producto'),
  body('productos.*.productoId')
    .isInt({ min: 1 }).withMessage('ID de producto inválido'),
  body('productos.*.cantidad')
    .isInt({ min: 1 }).withMessage('La cantidad debe ser al menos 1'),
  body('total')
    .isFloat({ min: 0 }).withMessage('El total debe ser un número positivo'),
  manejarErrores
];

// Validaciones para Usuario
const validarUsuario = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
  body('email')
    .trim()
    .notEmpty().withMessage('El email es obligatorio')
    .isEmail().withMessage('Debe ser un email válido'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  manejarErrores
];

// Validaciones para Login
const validarLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('El email es obligatorio')
    .isEmail().withMessage('Debe ser un email válido'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria'),
  manejarErrores
];

// Validaciones para Encuesta
const validarEncuesta = [
  body('opinion')
    .trim()
    .notEmpty().withMessage('La opinión es obligatoria')
    .isLength({ min: 10, max: 1000 }).withMessage('La opinión debe tener entre 10 y 1000 caracteres'),
  body('email')
    .trim()
    .notEmpty().withMessage('El email es obligatorio')
    .isEmail().withMessage('Debe ser un email válido'),
  body('acepta_terminos')
    .isBoolean().withMessage('Debe aceptar los términos'),
  body('puntuacion')
    .isInt({ min: 1, max: 10 }).withMessage('La puntuación debe estar entre 1 y 10'),
  manejarErrores
];

// Validaciones para paginación
const validarPaginacion = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('La página debe ser un número entero positivo'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('El límite debe estar entre 1 y 100'),
  manejarErrores
];

// Validación de ID en parámetros
const validarId = [
  param('id').isInt({ min: 1 }).withMessage('ID inválido'),
  manejarErrores
];

module.exports = {
  manejarErrores,
  validarProducto,
  validarProductoActualizacion,
  validarVenta,
  validarUsuario,
  validarLogin,
  validarEncuesta,
  validarPaginacion,
  validarId
};
