const { sequelize, Usuario, Producto, syncDatabase } = require('../models');
const bcrypt = require('bcryptjs');

// Datos de productos de ejemplo (productos digitales/virtuales como licencias de software)
const productosEjemplo = [
  // Tipo 1: Licencias de Software
  {
    nombre: 'Licencia Premium Suite Pro',
    descripcion: 'Suite completa de productividad con herramientas avanzadas de edición, análisis y gestión',
    precio: 299.99,
    tipo: 'tipo1',
    stock: 100,
    activo: true,
    imagen: '/uploads/placeholder-software.png'
  },
  {
    nombre: 'Licencia Developer Tools',
    descripcion: 'Conjunto de herramientas para desarrollo de software con IDE integrado y debugging',
    precio: 199.99,
    tipo: 'tipo1',
    stock: 150,
    activo: true,
    imagen: '/uploads/placeholder-software.png'
  },
  {
    nombre: 'Licencia Design Master',
    descripcion: 'Software profesional de diseño gráfico con inteligencia artificial integrada',
    precio: 349.99,
    tipo: 'tipo1',
    stock: 80,
    activo: true,
    imagen: '/uploads/placeholder-software.png'
  },
  {
    nombre: 'Licencia Business Analytics',
    descripcion: 'Plataforma de análisis de datos empresariales con dashboards interactivos',
    precio: 249.99,
    tipo: 'tipo1',
    stock: 120,
    activo: true,
    imagen: '/uploads/placeholder-software.png'
  },
  {
    nombre: 'Licencia Security Shield',
    descripcion: 'Suite de seguridad empresarial con protección avanzada contra amenazas',
    precio: 179.99,
    tipo: 'tipo1',
    stock: 200,
    activo: true,
    imagen: '/uploads/placeholder-software.png'
  },
  {
    nombre: 'Licencia Cloud Workspace',
    descripcion: 'Espacio de trabajo en la nube con almacenamiento ilimitado y colaboración en tiempo real',
    precio: 159.99,
    tipo: 'tipo1',
    stock: 90,
    activo: false,
    imagen: '/uploads/placeholder-software.png'
  },

  // Tipo 2: Cursos Online
  {
    nombre: 'Curso Full Stack Development',
    descripcion: 'Programa completo de desarrollo web desde frontend hasta backend y bases de datos',
    precio: 149.99,
    tipo: 'tipo2',
    stock: 500,
    activo: true,
    imagen: '/uploads/placeholder-curso.png'
  },
  {
    nombre: 'Curso Machine Learning Avanzado',
    descripcion: 'Aprende algoritmos de ML, redes neuronales y deep learning con proyectos reales',
    precio: 189.99,
    tipo: 'tipo2',
    stock: 300,
    activo: true,
    imagen: '/uploads/placeholder-curso.png'
  },
  {
    nombre: 'Curso Diseño UX/UI Profesional',
    descripcion: 'Masterclass de diseño de experiencia de usuario e interfaces modernas',
    precio: 129.99,
    tipo: 'tipo2',
    stock: 250,
    activo: true,
    imagen: '/uploads/placeholder-curso.png'
  },
  {
    nombre: 'Curso Marketing Digital 360',
    descripcion: 'Estrategias completas de marketing digital, SEO, SEM y redes sociales',
    precio: 99.99,
    tipo: 'tipo2',
    stock: 400,
    activo: true,
    imagen: '/uploads/placeholder-curso.png'
  },
  {
    nombre: 'Curso Data Science Python',
    descripcion: 'Análisis de datos con Python, pandas, numpy y visualización con matplotlib',
    precio: 169.99,
    tipo: 'tipo2',
    stock: 350,
    activo: true,
    imagen: '/uploads/placeholder-curso.png'
  },
  {
    nombre: 'Curso Blockchain y Criptomonedas',
    descripcion: 'Tecnología blockchain, smart contracts y desarrollo de aplicaciones descentralizadas',
    precio: 199.99,
    tipo: 'tipo2',
    stock: 200,
    activo: true,
    imagen: '/uploads/placeholder-curso.png'
  },
  {
    nombre: 'Curso Fotografía Digital Profesional',
    descripcion: 'Técnicas avanzadas de fotografía y edición con lightroom y photoshop',
    precio: 119.99,
    tipo: 'tipo2',
    stock: 180,
    activo: false,
    imagen: '/uploads/placeholder-curso.png'
  },
  {
    nombre: 'Curso Inteligencia Artificial',
    descripcion: 'Fundamentos de IA, procesamiento de lenguaje natural y visión por computadora',
    precio: 219.99,
    tipo: 'tipo2',
    stock: 150,
    activo: true,
    imagen: '/uploads/placeholder-curso.png'
  }
];

const inicializarBaseDeDatos = async () => {
  try {
    console.log('🔄 Iniciando configuración de la base de datos...\n');

    // Sincronizar base de datos (recrear tablas)
    console.log('📋 Sincronizando modelos...');
    await syncDatabase(true); // Force = true para recrear tablas

    console.log('✓ Modelos sincronizados\n');

    // Crear usuario administrador
    console.log('👤 Creando usuario administrador...');
    const adminPassword = 'admin123';

    const usuario = await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@autoservicio.com',
      password: adminPassword,
      rol: 'admin'
    });

    console.log('✓ Usuario creado:');
    console.log(`   Email: admin@autoservicio.com`);
    console.log(`   Password: admin123\n`);

    // Crear productos de ejemplo
    console.log('📦 Creando productos de ejemplo...');

    for (const producto of productosEjemplo) {
      await Producto.create(producto);
    }

    console.log(`✓ ${productosEjemplo.length} productos creados\n`);

    // Resumen
    console.log('========================================');
    console.log('✅ Base de datos inicializada correctamente');
    console.log('========================================\n');
    console.log('📊 Resumen:');
    console.log(`   - 1 usuario administrador`);
    console.log(`   - ${productosEjemplo.length} productos`);
    console.log(`   - ${productosEjemplo.filter(p => p.tipo === 'tipo1').length} productos tipo1 (Licencias)`);
    console.log(`   - ${productosEjemplo.filter(p => p.tipo === 'tipo2').length} productos tipo2 (Cursos)`);
    console.log(`   - ${productosEjemplo.filter(p => p.activo).length} productos activos`);
    console.log(`   - ${productosEjemplo.filter(p => !p.activo).length} productos inactivos`);
    console.log('\n🚀 Ya puedes iniciar el servidor con: npm start\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error al inicializar la base de datos:', error);
    process.exit(1);
  }
};

// Ejecutar inicialización
inicializarBaseDeDatos();
