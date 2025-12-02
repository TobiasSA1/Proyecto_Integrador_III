const ExcelJS = require('exceljs');
const { Venta, Producto, Encuesta } = require('../models');

// Generar Excel de ventas
const generarExcelVentas = async () => {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Ventas');

    // Definir columnas
    worksheet.columns = [
      { header: 'ID Venta', key: 'id', width: 10 },
      { header: 'Cliente', key: 'nombreCliente', width: 30 },
      { header: 'Fecha', key: 'fecha', width: 20 },
      { header: 'Total', key: 'total', width: 15 },
      { header: 'Productos', key: 'productos', width: 50 }
    ];

    // Estilo del encabezado
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    // Obtener ventas con productos
    const ventas = await Venta.findAll({
      include: [{
        model: Producto,
        as: 'productos',
        through: {
          attributes: ['cantidad', 'precioUnitario', 'subtotal']
        }
      }],
      order: [['fecha', 'DESC']]
    });

    // Agregar filas
    ventas.forEach(venta => {
      const productosStr = venta.productos.map(p =>
        `${p.nombre} (x${p.VentaProducto.cantidad}) - $${p.VentaProducto.subtotal}`
      ).join(', ');

      worksheet.addRow({
        id: venta.id,
        nombreCliente: venta.nombreCliente,
        fecha: new Date(venta.fecha).toLocaleString('es-AR'),
        total: `$${parseFloat(venta.total).toFixed(2)}`,
        productos: productosStr
      });
    });

    // Ajustar altura de filas
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        row.height = 30;
      }
    });

    return workbook;
  } catch (error) {
    console.error('Error al generar Excel de ventas:', error);
    throw error;
  }
};

// Generar Excel de encuestas
const generarExcelEncuestas = async () => {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Encuestas');

    // Definir columnas
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Puntuación', key: 'puntuacion', width: 15 },
      { header: 'Opinión', key: 'opinion', width: 50 },
      { header: 'Fecha', key: 'fecha', width: 20 }
    ];

    // Estilo del encabezado
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF70AD47' }
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    // Obtener encuestas
    const encuestas = await Encuesta.findAll({
      order: [['fecha', 'DESC']]
    });

    // Agregar filas
    encuestas.forEach(encuesta => {
      worksheet.addRow({
        id: encuesta.id,
        email: encuesta.email,
        puntuacion: encuesta.puntuacion,
        opinion: encuesta.opinion,
        fecha: new Date(encuesta.fecha).toLocaleString('es-AR')
      });
    });

    // Ajustar altura de filas
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        row.height = 25;
      }
    });

    return workbook;
  } catch (error) {
    console.error('Error al generar Excel de encuestas:', error);
    throw error;
  }
};

module.exports = {
  generarExcelVentas,
  generarExcelEncuestas
};
