console.log("Aplicación de Carrito Iniciada.");

// --- 1. CONFIGURACIÓN ---
let carrito = []; 
let pedidoID = null; 
// Número de WhatsApp del vendedor (ejemplo: 58 424 591 0073)
const WHATSAPP_NUMBER = '584245910073'; 

/**
 * Genera un ID numérico de 9 dígitos para el pedido.
 */
function generarIDSeguro() {
    const min = 100000000; 
    const max = 999999999;
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// --- 2. BUSCAR ELEMENTOS DEL HTML (DOM) ---
const botonFlotante = document.getElementById('abrirModalCarrito');
const contadorElemento = document.getElementById('contador');
const modal = document.getElementById('modalCarrito');
const botonCerrarModal = document.getElementById('cerrarModalCarrito');
const listaModal = document.getElementById('lista-carrito-modal');
const totalModal = document.getElementById('total-carrito-modal');
const botonesAgregar = document.querySelectorAll('.btn-agregar');
const botonComprar = document.getElementById('btnComprar');
const displayID = document.getElementById('displayPedidoID'); 

// INPUTS DEL USUARIO
const inputNombre = document.getElementById('inputNombre');
const inputDireccion = document.getElementById('inputDireccion');

// Elementos del Modal de Instrucciones/Éxito (WhatsApp)
const successModal = document.getElementById('successModal');
const cerrarSuccessModal = document.getElementById('cerrarSuccessModal');
const successPedidoID = document.getElementById('successPedidoID');
const btnWhatsappFinal = document.getElementById('btnWhatsappFinal');
const btnCerrarFinal = document.getElementById('btnCerrarFinal');

// --- 3. FUNCIONES PRINCIPALES ---

function agregarProductoAlCarrito(nombre, precio) {
    precio = parseFloat(precio);
    let productoExistente = carrito.find(item => item.nombre === nombre);

    if (productoExistente) {
        productoExistente.cantidad += 1; 
    } else {
        const nuevoProducto = {
            nombre: nombre,
            precio: precio,
            cantidad: 1
        };
        carrito.push(nuevoProducto); 
    }
    
    actualizarContador();
    console.log(`Producto agregado: ${nombre}`);
}

/**
 * Función CLAVE: Quita una unidad o elimina totalmente el producto.
 * @param {string} nombre - El nombre del producto a quitar.
 */
function quitarProductoDelCarrito(nombre) {
    const indice = carrito.findIndex(item => item.nombre === nombre);

    if (indice !== -1) {
        // Restar una unidad
        if (carrito[indice].cantidad > 1) {
            carrito[indice].cantidad -= 1;
            console.log(`Unidad de ${nombre} restada. Nueva cantidad: ${carrito[indice].cantidad}`);
        } else {
            // Eliminar completamente si solo queda una unidad
            carrito.splice(indice, 1);
            console.log(`Producto ${nombre} eliminado completamente del carrito.`);
        }
    }
    
    actualizarContador();
    // Vuelve a cargar el modal para reflejar los cambios
    actualizarVistaModal();
}


function actualizarContador() {
    let totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    contadorElemento.textContent = totalItems;
    
    if (totalItems > 0) {
        contadorElemento.classList.add('visible');
    } else {
        contadorElemento.classList.remove('visible');
    }
}

function actualizarVistaModal() {
    listaModal.innerHTML = ''; 
    let totalGeneral = 0;
    
    // 1. Mostrar lista de productos
    if (carrito.length === 0) {
        listaModal.innerHTML = '<li class="text-center text-gray-500">El carrito está vacío. ¡Añade productos!</li>';
        totalModal.textContent = 'Total: $0.00';
        botonComprar.disabled = true;
        botonComprar.textContent = 'Añade productos para finalizar';
        return;
    }
    
    // Habilitar botón de compra si hay productos
    botonComprar.disabled = false;
    botonComprar.textContent = 'Finalizar y Enviar a WhatsApp';
    
    displayID.textContent = ''; 
    
    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        totalGeneral += subtotal;
        
        const elementoLista = document.createElement('li');
        elementoLista.innerHTML = `
            <div class="flex flex-col sm:flex-row justify-between w-full">
                <span class="text-gray-700">
                    <strong>${item.nombre}</strong> (x${item.cantidad})
                    <br>
                    <small class="text-gray-500">Unitario: $${item.precio.toFixed(2)}</small>
                </span>
                
                <div class="flex items-center space-x-2">
                    <strong class="text-lg text-[#ff7f50]">$${subtotal.toFixed(2)}</strong>
                    
                    <button class="btn-quitar-producto text-red-500 hover:text-red-700 p-1" data-nombre="${item.nombre}">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
        listaModal.appendChild(elementoLista);
    });

    // 2. Adjuntar Event Listeners a los botones de eliminar recién creados
    document.querySelectorAll('.btn-quitar-producto').forEach(boton => {
        boton.addEventListener('click', (e) => {
            const nombreProducto = e.currentTarget.getAttribute('data-nombre');
            quitarProductoDelCarrito(nombreProducto);
        });
    });
    
    // 3. Mostrar Total
    totalModal.textContent = `Total: $${totalGeneral.toFixed(2)}`;
}

/**
 * Función auxiliar para construir el cuerpo del mensaje de WhatsApp.
 */
function construirMensajeWhatsapp(id, items, total, nombreComprador, direccionEnvio) {
    let mensaje = `¡Hola Panadería La Esperanza! 👋\n`;
    mensaje += `Quisiera realizar este pedido. Por favor, confírmenme la disponibilidad y el total final.\n`;
    
    mensaje += `\n--------------------------------------------\n`;
    mensaje += `👤 *DATOS DEL CLIENTE:*\n`;
    mensaje += `Nombre: ${nombreComprador}\n`;
    mensaje += `Dirección: ${direccionEnvio}\n`;
    mensaje += `--------------------------------------------\n`;
    mensaje += `🛒 *REFERENCIA DE MI PEDIDO:* #${id}\n`;
    mensaje += `*Detalle de la Orden:*\n`;
    
    // Lista de productos: (Cantidad) x Nombre Producto | Subtotal
    items.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        mensaje += ` (${item.cantidad}) x ${item.nombre} | Subtotal: $${subtotal.toFixed(2)}\n`;
    });
    
    // Total estimado
    mensaje += `\n*TOTAL ESTIMADO: $${total.toFixed(2)} USD*\n`;
    mensaje += `\n--------------------------------------------\n`;
    
    // Campo de pago que aún necesita rellenar
    mensaje += `*FALTA CONFIRMAR:*\n`;
    mensaje += `Método de Pago (ej: Zelle/Pago Móvil/Efectivo):\n`;
    
    mensaje += `\n¡Espero su confirmación! Gracias.`;
    
    return mensaje;
}

/**
 * PASO 1: Valida campos, Genera ID y Abre el Modal de Instrucciones.
 */
function finalizarCompra() {
    if (carrito.length === 0) {
        alert('El carrito está vacío. Por favor, agregue productos.'); 
        return;
    }

    // VALIDACIÓN DE LOS CAMPOS DE NOMBRE Y DIRECCIÓN
    if (!inputNombre.value.trim()) {
        alert('Por favor, ingrese su Nombre Completo antes de finalizar.');
        inputNombre.focus();
        return;
    }
    if (!inputDireccion.value.trim()) {
        alert('Por favor, ingrese su Dirección de Envío/Retiro antes de finalizar.');
        inputDireccion.focus();
        return;
    }
    
    // Genera el ID y almacénalo
    pedidoID = generarIDSeguro();
    
    // Oculta el modal del carrito y muestra el modal de éxito/instrucciones
    modal.classList.remove('visible');
    successPedidoID.textContent = `#${pedidoID}`;
    successModal.classList.add('visible');
}

/**
 * PASO 2: Construye y Abre el Enlace de WhatsApp.
 */
function abrirEnlaceWhatsapp() {
    if (!pedidoID || carrito.length === 0) {
        alert('Error: No se ha generado un ID de Pedido o el carrito está vacío.');
        return;
    }
    
    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    
    // CAPTURA LOS DATOS DEL COMPRADOR
    const nombreComprador = inputNombre.value.trim() || 'No especificado';
    const direccionEnvio = inputDireccion.value.trim() || 'No especificada';
    
    // Llama a la función de construcción de mensaje con los datos
    const mensajeFinal = construirMensajeWhatsapp(pedidoID, carrito, total, nombreComprador, direccionEnvio);
    
    // Construye y abre el enlace de WhatsApp
    const mensajeCodificado = encodeURIComponent(mensajeFinal);
    
    // Construye el URL completo de WhatsApp
    const urlWhatsapp = `https://wa.me/${WHATSAPP_NUMBER}?text=${mensajeCodificado}`;
    
    // Abre el enlace en una nueva pestaña/app
    window.open(urlWhatsapp, '_blank');
}


// --- 4. EVENT LISTENERS ---

// Asignar eventos de "Agregar al Carrito"
botonesAgregar.forEach(boton => {
    if (!boton.classList.contains('unavailable')) {
        boton.addEventListener('click', () => {
            const nombre = boton.getAttribute('data-nombre');
            const precio = boton.getAttribute('data-precio');
            agregarProductoAlCarrito(nombre, precio);
        });
    }
});

// Eventos de control de modales: Abrir carrito
botonFlotante.addEventListener('click', () => {
    actualizarVistaModal(); 
    modal.classList.add('visible');
});

// Eventos de control de modales: Cerrar carrito
botonCerrarModal.addEventListener('click', () => {
    modal.classList.remove('visible');
});

// Evento principal para finalizar y mostrar instrucciones
botonComprar.addEventListener('click', finalizarCompra);

cerrarSuccessModal.addEventListener('click', () => {
    successModal.classList.remove('visible');
});

btnCerrarFinal.addEventListener('click', () => {
    successModal.classList.remove('visible');
});

btnWhatsappFinal.addEventListener('click', abrirEnlaceWhatsapp);

actualizarContador();