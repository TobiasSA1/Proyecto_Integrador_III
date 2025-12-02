const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Asegurar que los directorios existan
const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de almacenamiento para productos
const storageProductos = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'producto-' + uniqueSuffix + ext);
  }
});

// Configuración de almacenamiento para encuestas
const storageEncuestas = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'encuesta-' + uniqueSuffix + ext);
  }
});

// Filtro para validar tipos de archivo (solo imágenes)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos de imagen (jpeg, jpg, png, gif, webp)'));
  }
};

// Configuración de multer
const uploadProducto = multer({
  storage: storageProductos,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB máximo
  fileFilter: fileFilter
}).single('imagen');

const uploadEncuesta = multer({
  storage: storageEncuestas,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB máximo
  fileFilter: fileFilter
}).single('imagen');

// Middleware para manejar errores de multer
const manejarErrorUpload = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'Archivo demasiado grande',
        mensaje: 'El tamaño máximo permitido es 5MB'
      });
    }
    return res.status(400).json({
      error: 'Error al subir archivo',
      mensaje: err.message
    });
  } else if (err) {
    return res.status(400).json({
      error: 'Error al subir archivo',
      mensaje: err.message
    });
  }
  next();
};

module.exports = {
  uploadProducto,
  uploadEncuesta,
  manejarErrorUpload
};
