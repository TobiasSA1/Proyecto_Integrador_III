// ===========================
// GESTIÓN DE TEMAS
// ===========================

function inicializarTema() {
    const temaGuardado = localStorage.getItem(STORAGE_KEYS.TEMA) || TEMAS.CLARO;
    aplicarTema(temaGuardado);
    actualizarBotonTema(temaGuardado);
}

function cambiarTema() {
    const temaActual = localStorage.getItem(STORAGE_KEYS.TEMA) || TEMAS.CLARO;
    const nuevoTema = temaActual === TEMAS.CLARO ? TEMAS.OSCURO : TEMAS.CLARO;

    aplicarTema(nuevoTema);
    localStorage.setItem(STORAGE_KEYS.TEMA, nuevoTema);
    actualizarBotonTema(nuevoTema);
}

function aplicarTema(tema) {
    document.documentElement.setAttribute('data-theme', tema);
}

function actualizarBotonTema(tema) {
    const boton = document.getElementById('theme-toggle');
    if (boton) {
        boton.innerHTML = tema === TEMAS.CLARO ? '🌙 Oscuro' : '☀️ Claro';
    }
}

// ===========================
// GESTIÓN DEL CARRITO
// ===========================

function obtenerCarrito() {
    const carritoStr = localStorage.getItem(STORAGE_KEYS.CARRITO);
    return carritoStr ? JSON.parse(carritoStr) : [];
}

function guardarCarrito(carrito) {
    localStorage.setItem(STORAGE_KEYS.CARRITO, JSON.stringify(carrito));
    actualizarBadgeCarrito();
}

function agregarAlCarrito(producto, cantidad = 1) {
    const carrito = obtenerCarrito();
    const index = carrito.findIndex(item => item.id === producto.id);

    if (index !== -1) {
        carrito[index].cantidad += cantidad;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            descripcion: producto.descripcion,
            precio: parseFloat(producto.precio),
            imagen: producto.imagen,
            tipo: producto.tipo,
            cantidad: cantidad
        });
    }

    guardarCarrito(carrito);
    mostrarNotificacion(`${producto.nombre} agregado al carrito`, 'success');
}

function eliminarDelCarrito(productoId) {
    let carrito = obtenerCarrito();
    carrito = carrito.filter(item => item.id !== productoId);
    guardarCarrito(carrito);
}

function actualizarCantidadEnCarrito(productoId, cantidad) {
    const carrito = obtenerCarrito();
    const index = carrito.findIndex(item => item.id === productoId);

    if (index !== -1) {
        if (cantidad <= 0) {
            eliminarDelCarrito(productoId);
        } else {
            carrito[index].cantidad = cantidad;
            guardarCarrito(carrito);
        }
    }
}

function vaciarCarrito() {
    localStorage.removeItem(STORAGE_KEYS.CARRITO);
    actualizarBadgeCarrito();
}

function calcularTotalCarrito() {
    const carrito = obtenerCarrito();
    return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
}

function actualizarBadgeCarrito() {
    const badge = document.querySelector('.cart-badge');
    if (badge) {
        const carrito = obtenerCarrito();
        const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}

// ===========================
// GESTIÓN DEL NOMBRE DEL CLIENTE
// ===========================

function guardarNombreCliente(nombre) {
    localStorage.setItem(STORAGE_KEYS.NOMBRE_CLIENTE, nombre);
}

function obtenerNombreCliente() {
    return localStorage.getItem(STORAGE_KEYS.NOMBRE_CLIENTE) || '';
}

function verificarNombreCliente() {
    const nombre = obtenerNombreCliente();
    if (!nombre && !window.location.pathname.includes('index.html') && window.location.pathname !== '/') {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// ===========================
// LLAMADAS A LA API
// ===========================

async function fetchAPI(endpoint, options = {}) {
    try {
        const url = `${API_CONFIG.BASE_URL}${endpoint}`;
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error en fetchAPI:', error);
        throw error;
    }
}

async function obtenerProductos(page = 1, limit = 12, tipo = null) {
    let endpoint = `${API_CONFIG.ENDPOINTS.PRODUCTOS}?page=${page}&limit=${limit}&activo=true`;
    if (tipo) {
        endpoint += `&tipo=${tipo}`;
    }
    return await fetchAPI(endpoint);
}

async function obtenerProductoPorId(id) {
    return await fetchAPI(`${API_CONFIG.ENDPOINTS.PRODUCTOS}/${id}`);
}

async function crearVenta(ventaData) {
    return await fetchAPI(API_CONFIG.ENDPOINTS.VENTAS, {
        method: 'POST',
        body: JSON.stringify(ventaData)
    });
}

async function enviarEncuesta(formData) {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ENCUESTAS}`;
    return await fetch(url, {
        method: 'POST',
        body: formData // FormData con imagen
    }).then(res => res.json());
}

// ===========================
// NOTIFICACIONES
// ===========================

function mostrarNotificacion(mensaje, tipo = 'info') {
    const contenedor = document.getElementById('notificaciones') || crearContenedorNotificaciones();

    const notificacion = document.createElement('div');
    notificacion.className = `alert alert-${tipo}`;
    notificacion.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    notificacion.textContent = mensaje;

    contenedor.appendChild(notificacion);

    setTimeout(() => {
        notificacion.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notificacion.remove(), 300);
    }, 3000);
}

function crearContenedorNotificaciones() {
    const contenedor = document.createElement('div');
    contenedor.id = 'notificaciones';
    document.body.appendChild(contenedor);
    return contenedor;
}

// ===========================
// MODALES
// ===========================

function abrirModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function cerrarModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// ===========================
// FORMATEO
// ===========================

function formatearPrecio(precio) {
    return `$${parseFloat(precio).toFixed(2)}`;
}

function formatearFecha(fecha) {
    return new Date(fecha).toLocaleDateString('es-AR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ===========================
// RENDERIZADO DE HEADER
// ===========================

function renderizarHeader(paginaActual = '') {
    const carrito = obtenerCarrito();
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);

    return `
        <header class="header">
            <div class="header-content">
                <div class="header-brand">
                    <span class="logo">${APP_CONFIG.LOGO}</span>
                    <div>
                        <h1>${APP_CONFIG.NOMBRE}</h1>
                        <p class="students">${APP_CONFIG.ESTUDIANTES}</p>
                    </div>
                </div>
                <nav class="header-nav">
                    ${paginaActual !== 'productos' ? '<a href="productos.html" class="nav-link">🏠 Inicio</a>' : ''}
                    <a href="carrito.html" class="nav-link">
                        🛒 Carrito
                        <span class="cart-badge" style="display: ${totalItems > 0 ? 'inline-block' : 'none'}">${totalItems}</span>
                    </a>
                    <button id="theme-toggle" class="btn btn-sm btn-secondary" onclick="cambiarTema()">
                        🌙 Oscuro
                    </button>
                </nav>
            </div>
        </header>
    `;
}

// ===========================
// RENDERIZADO DE FOOTER
// ===========================

function renderizarFooter() {
    return `
        <footer class="footer">
            <p><strong>${APP_CONFIG.NOMBRE}</strong></p>
            <p>Desarrollado por: ${APP_CONFIG.ESTUDIANTES}</p>
            <p>&copy; 2024 - TP Programación III</p>
        </footer>
    `;
}

// ===========================
// LOADING
// ===========================

function mostrarLoading(contenedorId) {
    const contenedor = document.getElementById(contenedorId);
    if (contenedor) {
        contenedor.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
            </div>
        `;
    }
}

function ocultarLoading(contenedorId) {
    const contenedor = document.getElementById(contenedorId);
    if (contenedor) {
        contenedor.innerHTML = '';
    }
}

// ===========================
// INICIALIZACIÓN
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    inicializarTema();
    actualizarBadgeCarrito();
});

// Añadir animaciones CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
