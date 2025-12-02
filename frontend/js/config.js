// Configuración de la API
const API_CONFIG = {
    BASE_URL: 'http://localhost:3000/api',
    ENDPOINTS: {
        PRODUCTOS: '/productos',
        VENTAS: '/ventas',
        ENCUESTAS: '/encuestas'
    }
};

// Nombre de la aplicación
const APP_CONFIG = {
    NOMBRE: 'TechStore Autoservicio',
    LOGO: '🛒',
    ESTUDIANTES: 'Tobias Adriel Suarez',
    TIPOS_PRODUCTO: {
        tipo1: {
            nombre: 'Licencias de Software',
            icono: '💎'
        },
        tipo2: {
            nombre: 'Cursos Online',
            icono: '📚'
        }
    }
};

// Temas disponibles
const TEMAS = {
    CLARO: 'claro',
    OSCURO: 'oscuro'
};

// Configuración de localStorage
const STORAGE_KEYS = {
    TEMA: 'app_tema',
    NOMBRE_CLIENTE: 'app',
    CARRITO: 'app_carrito'
};
