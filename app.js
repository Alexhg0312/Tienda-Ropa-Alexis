// 1. Array vacío que representará nuestro carrito de compras
let carrito = [];

// 2. Referencias a los elementos del HTML
const btnAbrirCarrito = document.getElementById('btn-abrir-carrito');
const btnCerrarCarrito = document.getElementById('btn-cerrar-carrito');
const sidebarCarrito = document.getElementById('carrito-sidebar');
const overlayCarrito = document.getElementById('carrito-overlay');
const contenedorItemsCarrito = document.getElementById('contenedor-items-carrito');
const contadorCarrito = document.getElementById('contador-carrito');
const precioTotalCarrito = document.getElementById('precio-total');

// 3. Funciones para Abrir y Cerrar la interfaz del carrito
function abrirCarrito() {
    sidebarCarrito.classList.add('abierto');
    overlayCarrito.classList.add('abierto');
}

function cerrarCarrito() {
    sidebarCarrito.classList.remove('abierto');
    overlayCarrito.classList.remove('abierto');
}

btnAbrirCarrito.addEventListener('click', abrirCarrito);
btnCerrarCarrito.addEventListener('click', cerrarCarrito);
overlayCarrito.addEventListener('click', cerrarCarrito); 

// --- NUEVA FUNCIÓN: Guardar en la Memoria del Navegador ---
function sincronizarStorage() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

// 4. Función principal: Añadir un producto al carrito
function agregarAlCarrito(evento) {
    const boton = evento.target;
    
    const producto = {
        id: boton.getAttribute('data-id'),
        nombre: boton.getAttribute('data-nombre'),
        precio: parseInt(boton.getAttribute('data-precio')),
        imagen: boton.getAttribute('data-img'),
        cantidad: 1
    };

    const existe = carrito.some(item => item.id === producto.id);

    if (existe) {
        const carritoActualizado = carrito.map(item => {
            if (item.id === producto.id) {
                item.cantidad++;
                return item;
            }
            return item;
        });
        carrito = [...carritoActualizado];
    } else {
        carrito.push(producto);
    }

    actualizarHTMLCarrito();
    sincronizarStorage(); // Guardamos en memoria
    abrirCarrito();
}

// 5. Función para eliminar un producto
function eliminarDelCarrito(id) {
    carrito = carrito.filter(item => item.id !== id);
    actualizarHTMLCarrito();
    sincronizarStorage(); // Guardamos en memoria tras eliminar
}

// 6. Función para actualizar la vista (El HTML) del carrito
function actualizarHTMLCarrito() {
    contenedorItemsCarrito.innerHTML = '';

    if (carrito.length === 0) {
        contenedorItemsCarrito.innerHTML = '<p class="carrito-vacio">El carrito está vacío.</p>';
        contadorCarrito.innerText = "0";
        precioTotalCarrito.innerText = "0";
        return;
    }

    let total = 0;
    let cantidadTotal = 0;

    carrito.forEach(producto => {
        const div = document.createElement('div');
        div.classList.add('item-carrito');
        div.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <div class="item-info">
                <h4>${producto.nombre}</h4>
                <p>Cantidad: ${producto.cantidad}</p>
                <p><strong>$${(producto.precio * producto.cantidad).toLocaleString('es-CO')}</strong></p>
                <button class="btn-eliminar" onclick="eliminarDelCarrito('${producto.id}')">Eliminar</button>
            </div>
        `;
        contenedorItemsCarrito.appendChild(div);

        total += producto.precio * producto.cantidad;
        cantidadTotal += producto.cantidad;
    });

    contadorCarrito.innerText = cantidadTotal;
    precioTotalCarrito.innerText = total.toLocaleString('es-CO'); 
}

// 7. EVENTOS AL CARGAR LA PÁGINA (AQUÍ ESTÁ LA MAGIA NUEVA)
document.addEventListener('DOMContentLoaded', () => {
    
    // A. RECUPERAR MEMORIA: Si hay algo guardado de antes, lo cargamos
    if (localStorage.getItem('carrito')) {
        carrito = JSON.parse(localStorage.getItem('carrito'));
        actualizarHTMLCarrito();
    }

    // B. ACTIVAR BOTONES DE COMPRA
    const botonesAgregar = document.querySelectorAll('.btn-add-cart');
    botonesAgregar.forEach(boton => {
        boton.addEventListener('click', agregarAlCarrito);
    });

    // C. LÓGICA DE FILTROS DINÁMICOS
    const botonesFiltro = document.querySelectorAll('.btn-filtro');
    const productos = document.querySelectorAll('.product-card');

    botonesFiltro.forEach(boton => {
        boton.addEventListener('click', () => {
            // Quitar el color activo al botón anterior y ponerlo al nuevo
            botonesFiltro.forEach(btn => btn.classList.remove('activo'));
            boton.classList.add('activo');

            const filtro = boton.getAttribute('data-filtro');

            // Revisar cada producto y ocultarlo si no coincide
            productos.forEach(producto => {
                const categoria = producto.getAttribute('data-categoria');
                if (filtro === 'todos' || filtro === categoria) {
                    producto.classList.remove('oculto');
                } else {
                    producto.classList.add('oculto');
                }
            });
        });
    });

    // D. ENVIAR PEDIDO A WHATSAPP
    const btnFinalizarCompra = document.getElementById('btn-finalizar-compra');
    btnFinalizarCompra.addEventListener('click', () => {
        if (carrito.length === 0) {
            alert("Tu carrito está vacío. ¡Agrega prendas con estilo primero!");
            return;
        }

        // Construir el mensaje
        let mensaje = "Hola MI ESTILO, quiero realizar el siguiente pedido:\n\n";
        let totalPedido = 0;

        carrito.forEach(item => {
            mensaje += `- ${item.cantidad}x ${item.nombre} ($${(item.precio * item.cantidad).toLocaleString('es-CO')})\n`;
            totalPedido += item.precio * item.cantidad;
        });

        mensaje += `\n*Total a pagar: $${totalPedido.toLocaleString('es-CO')}*`;

        // REEMPLAZA ESTE NÚMERO con tu WhatsApp real (código de país sin el +)
        const numeroWhatsApp = "573208034539"; 
        
        // Codificamos el texto para que los espacios y saltos de línea funcionen en la URL
        const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
        
        // Abrir en una nueva pestaña
        window.open(url, '_blank');
    });

    
});