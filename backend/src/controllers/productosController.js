const { Producto } = require('../models');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');

// Obtener todos los productos activos con paginación
const obtenerProductos = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const tipo = req.query.tipo; // Filtro opcional por tipo
    const activo = req.query.activo !== undefined ? req.query.activo === 'true' : true;

    const whereClause = { activo };
    if (tipo) {
      whereClause.tipo = tipo;
    }

    const { count, rows } = await Producto.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      productos: rows,
      paginacion: {
        total: count,
        pagina: page,
        limite: limit,
        totalPaginas: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudieron obtener los productos'
    });
  }
};

// Obtener un producto por ID
const obtenerProductoPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await Producto.findByPk(id);

    if (!producto) {
      return res.status(404).json({
        error: 'No encontrado',
        mensaje: 'Producto no encontrado'
      });
    }

    res.json(producto);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo obtener el producto'
    });
  }
};

// Crear un nuevo producto
const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, tipo, stock } = req.body;
    const imagen = req.file ? `/uploads/${req.file.filename}` : null;

    const nuevoProducto = await Producto.create({
      nombre,
      descripcion,
      precio,
      imagen,
      tipo,
      stock: stock || 100,
      activo: true
    });

    res.status(201).json({
      mensaje: 'Producto creado exitosamente',
      producto: nuevoProducto
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo crear el producto'
    });
  }
};

// Actualizar un producto
const actualizarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, tipo, stock, activo } = req.body;

    const producto = await Producto.findByPk(id);

    if (!producto) {
      return res.status(404).json({
        error: 'No encontrado',
        mensaje: 'Producto no encontrado'
      });
    }

    // Si hay nueva imagen, eliminar la anterior
    if (req.file) {
      if (producto.imagen) {
        const imagenAnterior = path.join(__dirname, '../../public', producto.imagen);
        if (fs.existsSync(imagenAnterior)) {
          fs.unlinkSync(imagenAnterior);
        }
      }
      producto.imagen = `/uploads/${req.file.filename}`;
    }

    // Actualizar campos
    if (nombre !== undefined) producto.nombre = nombre;
    if (descripcion !== undefined) producto.descripcion = descripcion;
    if (precio !== undefined) producto.precio = precio;
    if (tipo !== undefined) producto.tipo = tipo;
    if (stock !== undefined) producto.stock = stock;
    if (activo !== undefined) producto.activo = activo;

    await producto.save();

    res.json({
      mensaje: 'Producto actualizado exitosamente',
      producto
    });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo actualizar el producto'
    });
  }
};

// Eliminar producto (baja lógica)
const eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await Producto.findByPk(id);

    if (!producto) {
      return res.status(404).json({
        error: 'No encontrado',
        mensaje: 'Producto no encontrado'
      });
    }

    producto.activo = false;
    await producto.save();

    res.json({
      mensaje: 'Producto desactivado exitosamente',
      producto
    });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo eliminar el producto'
    });
  }
};

// Activar producto
const activarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await Producto.findByPk(id);

    if (!producto) {
      return res.status(404).json({
        error: 'No encontrado',
        mensaje: 'Producto no encontrado'
      });
    }

    producto.activo = true;
    await producto.save();

    res.json({
      mensaje: 'Producto activado exitosamente',
      producto
    });
  } catch (error) {
    console.error('Error al activar producto:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo activar el producto'
    });
  }
};

module.exports = {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  activarProducto
};
