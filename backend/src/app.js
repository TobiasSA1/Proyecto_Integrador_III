// ==========================================
// SERVIDOR PRINCIPAL DEL BACKEND
// ==========================================
// Este archivo es el punto de entrada de la aplicación backend.
// Configura Express, conecta a la base de datos, y define las rutas.

// ==========================================
// IMPORTACIONES DE DEPENDENCIAS
// ==========================================
// Express: Framework web para Node.js que facilita la creación de APIs y servidores
const express = require('express');
// Path: Módulo nativo de Node.js para manejar rutas de archivos y directorios
const path = require('path');
// CORS: Middleware para habilitar peticiones entre diferentes dominios (Cross-Origin Resource Sharing)
// Necesario para que el frontend pueda comunicarse con el backend
const cors = require('cors');
// Express-session: Middleware para manejar sesiones de usuario (login persistente)
const session = require('express-session');
// Method-override: Middleware para soportar métodos HTTP PUT y DELETE desde formularios HTML
const methodOverride = require('method-override');
// Database: Importamos funciones para conectar y verificar la base de datos
const { testConnection, sequelize } = require('./config/database');
// Models: Importamos la función para sincronizar los modelos con la base de datos
const { syncDatabase } = require('./models');

// ==========================================
// IMPORTAR RUTAS DE LA APLICACIÓN
// ==========================================
// Cada archivo de rutas maneja un conjunto específico de endpoints
const productosRoutes = require('./routes/productos'); // Rutas para gestionar productos (CRUD)
const ventasRoutes = require('./routes/ventas'); // Rutas para gestionar ventas
const usuariosRoutes = require('./routes/usuarios'); // Rutas para gestionar usuarios y autenticación
const encuestasRoutes = require('./routes/encuestas'); // Rutas para gestionar encuestas
const logsRoutes = require('./routes/logs'); // Rutas para gestionar logs del sistema
const adminRoutes = require('./routes/admin'); // Rutas para el panel administrativo (vistas EJS)

// ==========================================
// INICIALIZACIÓN DE EXPRESS
// ==========================================
const app = express(); // Crear instancia de Express
const PORT = process.env.PORT || 3000; // Puerto del servidor (3000 por defecto, o desde variable de entorno)

// ==========================================
// CONFIGURACIÓN DEL MOTOR DE VISTAS (EJS)
// ==========================================
// EJS (Embedded JavaScript) es un motor de plantillas que permite generar HTML dinámico
app.set('view engine', 'ejs'); // Establecer EJS como motor de plantillas
app.set('views', path.join(__dirname, 'views')); // Carpeta donde se encuentran las vistas

// ==========================================
// MIDDLEWARES GLOBALES
// ==========================================
// Los middlewares son funciones que se ejecutan en cada petición antes de llegar a las rutas

// CORS: Permite que el frontend (en otro puerto o dominio) pueda hacer peticiones al backend
app.use(cors());

// express.json(): Permite recibir y parsear datos en formato JSON en las peticiones
app.use(express.json());

// express.urlencoded(): Permite recibir datos desde formularios HTML (application/x-www-form-urlencoded)
// extended: true permite parsear objetos y arrays anidados
app.use(express.urlencoded({ extended: true }));

// method-override: Permite usar PUT y DELETE desde formularios HTML que solo soportan GET y POST
// Se activa con el parámetro _method en la URL (ej: ?_method=DELETE)
app.use(methodOverride('_method'));

// Archivos estáticos: Sirve archivos públicos (imágenes, CSS, JS) desde la carpeta 'public'
// Las imágenes subidas estarán disponibles en /uploads/nombre-archivo.jpg
app.use(express.static(path.join(__dirname, '../public')));

// ==========================================
// CONFIGURACIÓN DE SESIONES
// ==========================================
// Las sesiones permiten mantener el estado de login del usuario entre peticiones
app.use(session({
  // secret: Clave secreta para firmar las sesiones (debe ser un string aleatorio en producción)
  secret: 'autoservicio-secret-key-2024',
  // resave: false = No guardar la sesión si no fue modificada
  resave: false,
  // saveUninitialized: false = No guardar sesiones vacías
  saveUninitialized: false,
  // cookie: Configuración de la cookie de sesión
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 // Duración de la cookie: 24 horas (en milisegundos)
  }
}));

// ==========================================
// DEFINICIÓN DE RUTAS
// ==========================================

// --- RUTAS DE LA API REST (responden con JSON) ---
// Estas rutas son consumidas por el frontend del cliente

// /api/productos: CRUD completo de productos + paginación
app.use('/api/productos', productosRoutes);

// /api/ventas: Crear ventas y obtener estadísticas
app.use('/api/ventas', ventasRoutes);

// /api/usuarios: Crear usuarios y login (responde con JSON)
app.use('/api/usuarios', usuariosRoutes);

// /api/encuestas: Gestionar encuestas de satisfacción
app.use('/api/encuestas', encuestasRoutes);

// /api/logs: Obtener logs del sistema
app.use('/api/logs', logsRoutes);

// --- RUTAS DEL PANEL ADMIN (responden con HTML/EJS) ---
// Estas rutas son para el panel administrativo web

// /admin: Login, dashboard, ABM de productos, registros, etc.
app.use('/admin', adminRoutes);

// ==========================================
// RUTA RAÍZ (/)
// ==========================================
// Página de bienvenida del backend cuando se accede a http://localhost:3000
app.get('/', (req, res) => {
  // Envía un HTML simple con información del servidor
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Autoservicio - Sistema</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: Arial, sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .container {
          background: white;
          padding: 3rem;
          border-radius: 15px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
          text-align: center;
          max-width: 500px;
        }
        h1 { color: #333; margin-bottom: 1rem; }
        p { color: #666; margin-bottom: 2rem; }
        .buttons { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
        a {
          display: inline-block;
          padding: 1rem 2rem;
          background: #667eea;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-weight: bold;
          transition: all 0.3s;
        }
        a:hover { background: #5568d3; transform: translateY(-2px); }
        .admin { background: #764ba2; }
        .admin:hover { background: #653a8a; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🛒 Sistema de Autoservicio</h1>
        <p>Backend en funcionamiento correctamente</p>
        <div class="buttons">
          <a href="/admin/login" class="admin">Panel Administrativo</a>
        </div>
        <p style="margin-top: 2rem; font-size: 0.9rem;">
          Para acceder al frontend del cliente, abra el archivo index.html en la carpeta frontend
        </p>
      </div>
    </body>
    </html>
  `);
});

// ==========================================
// MANEJO DE ERRORES
// ==========================================

// Middleware para manejar rutas no encontradas (404)
// Este middleware se ejecuta si ninguna ruta anterior coincide con la petición
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    mensaje: 'La ruta solicitada no existe'
  });
});

// Middleware para manejar errores generales del servidor (500)
// Este middleware se ejecuta cuando hay un error en cualquier parte de la aplicación
// El parámetro 'err' contiene información del error
// IMPORTANTE: Este middleware debe tener 4 parámetros para que Express lo reconozca como manejador de errores
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Error del servidor',
    mensaje: err.message
  });
});

// ==========================================
// FUNCIÓN DE INICIALIZACIÓN DEL SERVIDOR
// ==========================================
// Esta función se encarga de:
// 1. Verificar la conexión a la base de datos
// 2. Sincronizar los modelos (crear/actualizar tablas)
// 3. Iniciar el servidor Express
const iniciarServidor = async () => {
  try {
    // PASO 1: Verificar conexión a la base de datos
    console.log('Verificando conexión a la base de datos...');
    const conexionExitosa = await testConnection();

    // Si no se puede conectar, salir del proceso
    if (!conexionExitosa) {
      console.error('❌ No se pudo conectar a la base de datos');
      process.exit(1); // Salir con código de error
    }

    // PASO 2: Sincronizar modelos con la base de datos
    // false = No forzar recreación de tablas (mantener datos existentes)
    // Si las tablas no existen, las crea. Si existen, las actualiza sin borrar datos.
    await syncDatabase(false);

    // PASO 3: Iniciar el servidor en el puerto especificado
    app.listen(PORT, () => {
      // Mostrar mensaje de éxito con información útil
      console.log('\n========================================');
      console.log('🚀 Servidor iniciado exitosamente');
      console.log(`📍 URL: http://localhost:${PORT}`);
      console.log(`🔧 Admin: http://localhost:${PORT}/admin/login`);
      console.log(`📊 API: http://localhost:${PORT}/api`);
      console.log('========================================\n');
    });
  } catch (error) {
    // Si hay algún error en la inicialización, mostrar y salir
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1); // Salir con código de error
  }
};

// ==========================================
// EJECUTAR EL SERVIDOR
// ==========================================
// Llamar a la función de inicialización cuando se ejecuta el archivo
iniciarServidor();

// ==========================================
// EXPORTAR LA APLICACIÓN
// ==========================================
// Exportamos la instancia de Express por si se necesita en otros archivos
// (por ejemplo, para testing)
module.exports = app;
