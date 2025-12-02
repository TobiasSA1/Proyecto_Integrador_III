// Middleware de autenticación simple con sesiones

const verificarSesion = (req, res, next) => {
  if (req.session && req.session.usuario) {
    return next();
  }

  // Si es petición AJAX, devolver JSON
  if (req.xhr || req.headers.accept.indexOf('json') > -1) {
    return res.status(401).json({
      error: 'No autorizado',
      mensaje: 'Debe iniciar sesión para acceder a este recurso'
    });
  }

  // Si es petición normal, redirigir al login
  return res.redirect('/admin/login');
};

const verificarAdmin = (req, res, next) => {
  if (req.session && req.session.usuario && req.session.usuario.rol === 'admin') {
    return next();
  }

  return res.status(403).json({
    error: 'Acceso denegado',
    mensaje: 'No tiene permisos para acceder a este recurso'
  });
};

module.exports = {
  verificarSesion,
  verificarAdmin
};
