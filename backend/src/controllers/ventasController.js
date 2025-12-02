// ==========================================
// CONTROLADOR DE VENTAS
// ==========================================
// Este archivo maneja toda la lógica de negocio relacionada con las ventas
// Incluye: crear ventas, obtener ventas, estadísticas, etc.

// Importar modelos necesarios de la base de datos
const { Venta, Producto, VentaProducto } = require('../models');
// Importar instancia de Sequelize para usar transacciones y queries personalizadas
const { sequelize } = require('../config/database');

// ==========================================
// CREAR UNA NUEVA VENTA
// ==========================================
/**
 * Función: crearVenta
 * Propósito: Procesar una nueva venta en el sistema
 *
 * Flujo:
 * 1. Iniciar transacción (para revertir si hay error)
 * 2. Crear registro de venta
 * 3. Validar cada producto (existe, activo, stock suficiente)
 * 4. Crear detalles de venta (VentaProducto)
 * 5. Descontar stock de cada producto
 * 6. Confirmar transacción
 *
 * @param {Object} req.body - { nombreCliente, productos[], total }
 * @returns {Object} - Venta creada con sus productos
 */
const crearVenta = async (req, res) => {
  // TRANSACCIÓN: Permite revertir todos los cambios si hay un error
  // Esto garantiza que o se guarda todo correctamente o no se guarda nada
  const transaction = await sequelize.transaction();

  try {
    // Extraer datos del body de la petición
    const { nombreCliente, productos, total } = req.body;

    // Estructura esperada de 'productos':
    // [
    //   { productoId: 1, cantidad: 2 },
    //   { productoId: 3, cantidad: 1 }
    // ]

    // PASO 1: Crear el registro principal de la venta
    const nuevaVenta = await Venta.create({
      nombreCliente,  // Nombre del cliente que realiza la compra
      total,          // Total calculado en el frontend
      fecha: new Date() // Fecha actual de la venta
    }, { transaction }); // Usar la transacción para poder revertir si falla algo

    // PASO 2: Procesar cada producto de la venta
    for (const item of productos) {
      // Buscar el producto en la base de datos por su ID
      const producto = await Producto.findByPk(item.productoId);

      // VALIDACIÓN 1: Verificar que el producto existe
      if (!producto) {
        // Si el producto no existe, revertir todos los cambios
        await transaction.rollback();
        return res.status(404).json({
          error: 'Producto no encontrado',
          mensaje: `El producto con ID ${item.productoId} no existe`
        });
      }

      // VALIDACIÓN 2: Verificar que el producto está activo (no fue dado de baja)
      if (!producto.activo) {
        await transaction.rollback();
        return res.status(400).json({
          error: 'Producto no disponible',
          mensaje: `El producto ${producto.nombre} no está disponible`
        });
      }

      // VALIDACIÓN 3: Verificar que hay suficiente stock
      if (producto.stock < item.cantidad) {
        await transaction.rollback();
        return res.status(400).json({
          error: 'Stock insuficiente',
          mensaje: `No hay suficiente stock de ${producto.nombre}. Stock disponible: ${producto.stock}`
        });
      }

      // Calcular el subtotal para este producto
      // subtotal = precio unitario × cantidad
      const subtotal = parseFloat(producto.precio) * parseInt(item.cantidad);

      // PASO 3: Crear el registro en la tabla intermedia (VentaProducto)
      // Esta tabla relaciona la venta con cada producto comprado
      await VentaProducto.create({
        ventaId: nuevaVenta.id,           // ID de la venta que acabamos de crear
        productoId: producto.id,          // ID del producto
        cantidad: item.cantidad,          // Cantidad comprada
        precioUnitario: producto.precio,  // Precio al momento de la compra (histórico)
        subtotal                          // Total de este item (precio × cantidad)
      }, { transaction });

      // PASO 4: Descontar el stock del producto
      // Esto asegura que el inventario se actualice automáticamente
      producto.stock -= item.cantidad;
      await producto.save({ transaction }); // Guardar con la misma transacción
    }

    // Si llegamos aquí, todo salió bien
    // CONFIRMAR la transacción (hacer permanentes todos los cambios)
    await transaction.commit();

    // PASO 5: Obtener la venta completa con todos sus productos
    // Esto es para devolverla al frontend con toda la información
    const ventaCompleta = await Venta.findByPk(nuevaVenta.id, {
      include: [{
        model: Producto,
        as: 'productos', // Alias definido en las relaciones
        through: {
          // Incluir los campos de la tabla intermedia (VentaProducto)
          attributes: ['cantidad', 'precioUnitario', 'subtotal']
        }
      }]
    });

    // Responder con éxito
    res.status(201).json({
      mensaje: 'Venta creada exitosamente',
      venta: ventaCompleta
    });

  } catch (error) {
    // Si hay CUALQUIER error, revertir todos los cambios
    await transaction.rollback();
    console.error('Error al crear venta:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo crear la venta'
    });
  }
};

// ==========================================
// OBTENER TODAS LAS VENTAS
// ==========================================
/**
 * Función: obtenerVentas
 * Propósito: Devolver lista completa de ventas con sus productos
 * Usado en: Panel administrativo para ver historial de ventas
 */
const obtenerVentas = async (req, res) => {
  try {
    // Buscar todas las ventas e incluir sus productos relacionados
    const ventas = await Venta.findAll({
      include: [{
        model: Producto,
        as: 'productos',
        through: {
          // Incluir datos de la tabla intermedia
          attributes: ['cantidad', 'precioUnitario', 'subtotal']
        }
      }],
      // Ordenar por fecha descendente (más recientes primero)
      order: [['fecha', 'DESC']]
    });

    res.json(ventas);
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudieron obtener las ventas'
    });
  }
};

// ==========================================
// OBTENER UNA VENTA POR ID
// ==========================================
/**
 * Función: obtenerVentaPorId
 * Propósito: Obtener detalles completos de una venta específica
 * Usado en: Ver detalle de una venta individual
 */
const obtenerVentaPorId = async (req, res) => {
  try {
    // Obtener ID desde los parámetros de la URL (ej: /api/ventas/5)
    const { id } = req.params;

    // Buscar la venta por su ID primario
    const venta = await Venta.findByPk(id, {
      include: [{
        model: Producto,
        as: 'productos',
        through: {
          attributes: ['cantidad', 'precioUnitario', 'subtotal']
        }
      }]
    });

    // Verificar si existe
    if (!venta) {
      return res.status(404).json({
        error: 'No encontrado',
        mensaje: 'Venta no encontrada'
      });
    }

    res.json(venta);
  } catch (error) {
    console.error('Error al obtener venta:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo obtener la venta'
    });
  }
};

// ==========================================
// OBTENER ESTADÍSTICAS DE VENTAS
// ==========================================
/**
 * Función: obtenerEstadisticas
 * Propósito: Calcular y devolver estadísticas para el panel admin
 *
 * Estadísticas incluidas:
 * - Top 10 productos más vendidos
 * - Top 10 ventas más caras
 * - Totales generales (cantidad, recaudación, promedio)
 * - Ventas por día (últimos 7 días)
 *
 * Usado en: Pantalla de Registros (requerimiento extra final)
 */
const obtenerEstadisticas = async (req, res) => {
  try {
    // ESTADÍSTICA 1: Top 10 productos más vendidos
    // Usamos query SQL directa para mejor performance
    const productosMasVendidos = await sequelize.query(`
      SELECT
        p.id,                                    -- ID del producto
        p.nombre,                                -- Nombre del producto
        p.imagen,                                -- Imagen del producto
        SUM(vp.cantidad) as total_vendido,      -- Suma de todas las cantidades vendidas
        SUM(vp.subtotal) as total_recaudado     -- Suma de todo lo recaudado por este producto
      FROM productos p
      INNER JOIN venta_productos vp ON p.id = vp.productoId
      GROUP BY p.id                              -- Agrupar por producto
      ORDER BY total_vendido DESC                -- Ordenar por cantidad vendida
      LIMIT 10                                   -- Solo los 10 primeros
    `, { type: sequelize.QueryTypes.SELECT }); // SELECT = devuelve solo los datos (no metadata)

    // ESTADÍSTICA 2: Top 10 ventas más caras
    const ventasMasCaras = await Venta.findAll({
      include: [{
        model: Producto,
        as: 'productos',
        through: {
          attributes: ['cantidad', 'precioUnitario', 'subtotal']
        }
      }],
      order: [['total', 'DESC']], // Ordenar por total descendente
      limit: 10                    // Solo 10 resultados
    });

    // ESTADÍSTICA 3: Totales generales
    // Usa funciones de agregación de SQL (COUNT, SUM, AVG)
    const totales = await Venta.findOne({
      attributes: [
        // COUNT: Cuenta cuántas ventas hay en total
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalVentas'],
        // SUM: Suma todos los totales de las ventas
        [sequelize.fn('SUM', sequelize.col('total')), 'totalRecaudado'],
        // AVG: Calcula el promedio de los totales
        [sequelize.fn('AVG', sequelize.col('total')), 'promedioVenta']
      ]
    });

    // ESTADÍSTICA 4: Ventas por día (últimos 7 días)
    // Útil para ver tendencias de ventas
    const ventasPorDia = await sequelize.query(`
      SELECT
        DATE(fecha) as dia,                      -- Extraer solo la fecha (sin hora)
        COUNT(*) as cantidad_ventas,             -- Contar ventas en ese día
        SUM(total) as total_dia                  -- Sumar el total vendido ese día
      FROM ventas
      WHERE fecha >= DATE('now', '-7 days')      -- Solo últimos 7 días
      GROUP BY DATE(fecha)                       -- Agrupar por día
      ORDER BY dia DESC                          -- Más reciente primero
    `, { type: sequelize.QueryTypes.SELECT });

    // Devolver todas las estadísticas en un solo objeto
    res.json({
      productosMasVendidos,
      ventasMasCaras,
      totales,
      ventasPorDia
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudieron obtener las estadísticas'
    });
  }
};

// ==========================================
// EXPORTAR FUNCIONES
// ==========================================
// Estas funciones serán usadas por las rutas en routes/ventas.js
module.exports = {
  crearVenta,
  obtenerVentas,
  obtenerVentaPorId,
  obtenerEstadisticas
};
