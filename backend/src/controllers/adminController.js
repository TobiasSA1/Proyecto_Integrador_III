const { Usuario, Producto, Venta, VentaProducto, Encuesta, Log } = require('../models');
const { sequelize } = require('../config/database');
const { generarExcelVentas, generarExcelEncuestas } = require('../utils/excelGenerator');

// ========== VISTAS ==========

// Mostrar página de login
const mostrarLogin = (req, res) => {
  res.render('admin/login', {
    error: null
  });
};

// Procesar login
const procesarLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario || !(await usuario.compararPassword(password))) {
      return res.render('admin/login', {
        error: 'Email o contraseña incorrectos'
      });
    }

    // Registrar el login
    await Log.create({
      usuarioId: usuario.id,
      accion: 'LOGIN',
      detalles: `Usuario ${usuario.nombre} inició sesión desde panel admin`,
      fecha: new Date(),
      ip: req.ip
    });

    // Guardar en sesión
    req.session.usuario = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    };

    res.redirect('/admin/dashboard');
  } catch (error) {
    console.error('Error en login:', error);
    res.render('admin/login', {
      error: 'Error al procesar el login'
    });
  }
};

// Mostrar dashboard
const mostrarDashboard = async (req, res) => {
  try {
    const productos = await Producto.findAll({
      order: [['tipo', 'ASC'], ['createdAt', 'DESC']]
    });

    // Agrupar por tipo
    const productosTipo1 = productos.filter(p => p.tipo === 'tipo1');
    const productosTipo2 = productos.filter(p => p.tipo === 'tipo2');

    res.render('admin/dashboard', {
      usuario: req.session.usuario,
      productosTipo1,
      productosTipo2,
      mensaje: req.query.mensaje || null
    });
  } catch (error) {
    console.error('Error al mostrar dashboard:', error);
    res.status(500).render('error', {
      mensaje: 'Error al cargar el dashboard'
    });
  }
};

// Mostrar formulario de alta de producto
const mostrarFormularioAlta = (req, res) => {
  res.render('admin/producto-form', {
    usuario: req.session.usuario,
    producto: null,
    accion: 'crear'
  });
};

// Mostrar formulario de edición de producto
const mostrarFormularioEdicion = async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await Producto.findByPk(id);

    if (!producto) {
      return res.redirect('/admin/dashboard?mensaje=Producto no encontrado');
    }

    res.render('admin/producto-form', {
      usuario: req.session.usuario,
      producto,
      accion: 'editar'
    });
  } catch (error) {
    console.error('Error al mostrar formulario de edición:', error);
    res.redirect('/admin/dashboard?mensaje=Error al cargar producto');
  }
};

// Procesar alta de producto
const procesarAlta = async (req, res) => {
  try {
    const { nombre, descripcion, precio, tipo, stock } = req.body;
    const imagen = req.file ? `/uploads/${req.file.filename}` : null;

    await Producto.create({
      nombre,
      descripcion,
      precio,
      imagen,
      tipo,
      stock: stock || 100,
      activo: true
    });

    res.redirect('/admin/dashboard?mensaje=Producto creado exitosamente');
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.redirect('/admin/dashboard?mensaje=Error al crear producto');
  }
};

// Procesar edición de producto
const procesarEdicion = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, tipo, stock } = req.body;

    const producto = await Producto.findByPk(id);

    if (!producto) {
      return res.redirect('/admin/dashboard?mensaje=Producto no encontrado');
    }

    // Actualizar campos
    producto.nombre = nombre;
    producto.descripcion = descripcion;
    producto.precio = precio;
    producto.tipo = tipo;
    producto.stock = stock;

    // Si hay nueva imagen, actualizar
    if (req.file) {
      producto.imagen = `/uploads/${req.file.filename}`;
    }

    await producto.save();

    res.redirect('/admin/dashboard?mensaje=Producto actualizado exitosamente');
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.redirect('/admin/dashboard?mensaje=Error al actualizar producto');
  }
};

// Desactivar producto
const desactivarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await Producto.findByPk(id);

    if (!producto) {
      return res.redirect('/admin/dashboard?mensaje=Producto no encontrado');
    }

    producto.activo = false;
    await producto.save();

    res.redirect('/admin/dashboard?mensaje=Producto desactivado exitosamente');
  } catch (error) {
    console.error('Error al desactivar producto:', error);
    res.redirect('/admin/dashboard?mensaje=Error al desactivar producto');
  }
};

// Activar producto
const activarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await Producto.findByPk(id);

    if (!producto) {
      return res.redirect('/admin/dashboard?mensaje=Producto no encontrado');
    }

    producto.activo = true;
    await producto.save();

    res.redirect('/admin/dashboard?mensaje=Producto activado exitosamente');
  } catch (error) {
    console.error('Error al activar producto:', error);
    res.redirect('/admin/dashboard?mensaje=Error al activar producto');
  }
};

// Mostrar página de registros
const mostrarRegistros = async (req, res) => {
  try {
    // Top 10 productos más vendidos
    const productosMasVendidos = await sequelize.query(`
      SELECT
        p.id,
        p.nombre,
        p.imagen,
        SUM(vp.cantidad) as total_vendido,
        SUM(vp.subtotal) as total_recaudado
      FROM productos p
      INNER JOIN venta_productos vp ON p.id = vp.productoId
      GROUP BY p.id
      ORDER BY total_vendido DESC
      LIMIT 10
    `, { type: sequelize.QueryTypes.SELECT });

    // Top 10 ventas más caras
    const ventasMasCaras = await Venta.findAll({
      include: [{
        model: VentaProducto,
        as: 'detalles',
        include: [Producto]
      }],
      order: [['total', 'DESC']],
      limit: 10
    });

    // Logs de inicio de sesión
    const logs = await Log.findAll({
      where: { accion: 'LOGIN' },
      include: [{
        model: Usuario,
        as: 'usuario',
        attributes: ['id', 'nombre', 'email']
      }],
      order: [['fecha', 'DESC']],
      limit: 50
    });

    // Estadísticas adicionales
    const totalVentas = await Venta.count();
    const totalRecaudado = await Venta.sum('total');
    const promedioVenta = await Venta.findOne({
      attributes: [[sequelize.fn('AVG', sequelize.col('total')), 'promedio']]
    });

    const totalProductos = await Producto.count({ where: { activo: true } });

    res.render('admin/registros', {
      usuario: req.session.usuario,
      productosMasVendidos,
      ventasMasCaras,
      logs,
      estadisticas: {
        totalVentas,
        totalRecaudado: totalRecaudado || 0,
        promedioVenta: promedioVenta?.dataValues?.promedio || 0,
        totalProductos
      }
    });
  } catch (error) {
    console.error('Error al mostrar registros:', error);
    res.status(500).render('error', {
      mensaje: 'Error al cargar los registros'
    });
  }
};

// Descargar Excel de ventas
const descargarExcelVentas = async (req, res) => {
  try {
    const workbook = await generarExcelVentas();

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=ventas_${Date.now()}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error al descargar Excel de ventas:', error);
    res.status(500).send('Error al generar el archivo Excel');
  }
};

// Descargar Excel de encuestas
const descargarExcelEncuestas = async (req, res) => {
  try {
    const workbook = await generarExcelEncuestas();

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=encuestas_${Date.now()}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error al descargar Excel de encuestas:', error);
    res.status(500).send('Error al generar el archivo Excel');
  }
};

// Logout
const logout = (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
};

module.exports = {
  mostrarLogin,
  procesarLogin,
  mostrarDashboard,
  mostrarFormularioAlta,
  mostrarFormularioEdicion,
  procesarAlta,
  procesarEdicion,
  desactivarProducto,
  activarProducto,
  mostrarRegistros,
  descargarExcelVentas,
  descargarExcelEncuestas,
  logout
};
