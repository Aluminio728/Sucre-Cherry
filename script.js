/* SUCRÉ CHERRY: funciones generales y carrito de compras */

// 00. Unificar los enlaces de la tienda y compactar el acceso a la cuenta.
// La carta digital tiene su propio encabezado y no se modifica.
(() => {
    const nav = document.querySelector('.header #menu');
    const pagina = location.pathname.split('/').pop() || 'index.html';
    const colecciones = [
        ['pasteles.html', 'Pasteles'], ['cupcakes.html', 'Cupcakes'],
        ['eclairs.html', 'Éclairs'], ['boulangerie.html', 'Boulangerie'],
        ['sorpresas.html', 'Cajas sorpresa']
    ];
    function enlace(ruta, texto) {
        const a = document.createElement('a');
        a.href = ruta;
        a.textContent = texto;
        return a;
    }
    if (nav) {
        const enlaces = [['index.html', 'Inicio'], ...colecciones, ['contacto.html', 'Contacto']];
        enlaces.forEach(([ruta, texto]) => {
            const a = nav.querySelector(`a[href="${ruta}"]`) || enlace(ruta, texto);
            if (ruta === pagina) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
            nav.append(a);
        });
    }
    // Completar las colecciones del pie sin sustituir sus otros apartados.
    document.querySelectorAll('.footer-grid > div').forEach(grupo => {
        if (grupo.querySelector('h3')?.textContent.trim() !== 'Colecciones') return;
        [...colecciones, ['carta.html', 'Nuestra carta']].forEach(([ruta, texto]) => {
            if (!grupo.querySelector(`a[href="${ruta}"]`)) grupo.append(enlace(ruta, texto));
        });
    });
    const cuenta = document.querySelector('.header .account');
    if (!cuenta || cuenta.querySelector('.account-menu')) return;
    const acceso = cuenta.querySelector('a[href="iniciar-sesion.html"]');
    const registro = cuenta.querySelector('a[href="registrarse.html"]');
    if (!acceso || !registro) return;
    const detalle = document.createElement('details');
    detalle.className = 'account-menu';
    detalle.innerHTML = `<summary class="account-icon" aria-label="Mi cuenta" title="Mi cuenta">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></svg>
    </summary><div class="account-dropdown"><strong>Mi cuenta</strong></div>`;
    const panel = detalle.querySelector('.account-dropdown');
    panel.append(acceso, registro);
    cuenta.append(detalle);
    document.addEventListener('click', e => {
        if (!detalle.contains(e.target)) detalle.open = false;
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && detalle.open && !e.defaultPrevented &&
            !document.querySelector('.cart-panel.active, .search-dialog[open]')) {
            e.preventDefault();
            detalle.open = false;
            detalle.querySelector('summary').focus();
        }
    });
})();

// 01. Menú móvil.
document.documentElement.classList.add('js');
const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-toggle');
if (toggle && menu) {
    function cerrarMenu(devuelveFoco = false) {
        if (!menu.classList.contains('open')) return;
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        if (devuelveFoco) toggle.focus();
    }
    toggle.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', e => {
        if (e.defaultPrevented || e.key !== 'Escape' || !menu.classList.contains('open') ||
            document.querySelector('.cart-panel.active, .search-dialog[open]')) return;
        if (menu.contains(document.activeElement) || document.activeElement === toggle) {
            e.preventDefault();
            cerrarMenu(true);
        }
    });
    menu.addEventListener('click', e => {
        if (e.target.closest('a')) cerrarMenu();
    });
    // Los enlaces del buscador pueden llevar a un producto de la misma página.
    document.addEventListener('sucre-mostrar-producto', () => cerrarMenu());
    const escritorio = window.matchMedia('(min-width: 1201px)');
    escritorio.addEventListener('change', e => {
        if (e.matches) cerrarMenu();
    });
}

// 02. Animaciones de aparición al desplazarse.
const elements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.01 });
    elements.forEach(el => {
        observer.observe(el);
        // Una sección nunca debe seguir invisible si se llega con Tab.
        el.addEventListener('focusin', () => {
            el.classList.add('visible');
            observer.unobserve(el);
        }, { once: true });
    });
} else {
    elements.forEach(el => el.classList.add('visible'));
}

// 03. Formularios de demostración.
document.querySelectorAll('form[data-demo]').forEach(form => {
    form.addEventListener('submit', event => {
        event.preventDefault();
        const status = form.querySelector('.status');
        if (status) status.textContent = 'Demostración: no se han enviado ni almacenado datos.';
    });
});

// 04. Completar la consulta con el producto seleccionado.
const products = {
    'pasteles-1': 'Milhojas de frutos rojos',
    'pasteles-2': 'Chocolate intenso',
    'pasteles-3': 'Vainilla y frutos rojos',
    'cupcakes-1': 'Cupcake de vainilla',
    'cupcakes-2': 'Cupcake de chocolate',
    'cupcakes-3': 'Cupcake de frambuesa',
    'eclairs-1': 'Éclair de chocolate',
    'eclairs-2': 'Éclair de vainilla',
    'eclairs-3': 'Éclair de café',
    'pasteles-4': 'Cheesecake de frambuesa',
    'pasteles-5': 'Tarta de limón',
    'pasteles-6': 'Ópera de chocolate y café',
    'cupcakes-4': 'Cupcake de limón y merengue',
    'cupcakes-5': 'Cupcake Cookies & Cream',
    'cupcakes-6': 'Cupcake Red Velvet',
    'eclairs-4': 'Éclair de pistacho',
    'eclairs-5': 'Éclair de caramelo salado',
    'eclairs-6': 'Éclair de avellanas',
    'boulangerie-1': 'Croissant clásico',
    'boulangerie-2': 'Croissant de almendras',
    'boulangerie-3': 'Pain au chocolat',
    'boulangerie-4': 'Brioche',
    'boulangerie-5': 'Madeleine',
    'boulangerie-6': 'Pan artesanal',
    'sorpresas-1': 'Petite Surprise',
    'sorpresas-2': 'Grande Surprise',
    'sorpresas-3': 'Surprise Familiale'
};
const selected = new URLSearchParams(location.search).get('producto');
const message = document.querySelector('#mensaje');
if (message && products[selected]) {
    message.value = 'Me gustaría consultar por ' + products[selected] + '.';
}

/* ==================================================
   DISPONIBILIDAD DEL CATÁLOGO (configuración de prueba)
   ================================================== */

// Todos los productos están disponibles salvo los que indiques aquí.
// Quita // de una línea de ejemplo para activar ese estado.
// Los códigos corresponden a la lista 'products' de arriba.
const STOCK = {
    // 'pasteles-1': 'agotado',
    // 'cupcakes-4': 'temporal',
    // 'boulangerie-1': 'disponible',
};

const sucreCatalogo = (() => {
    const etiquetas = {
        disponible: 'Disponible',
        agotado: 'Agotado',
        temporal: 'No disponible temporalmente'
    };
    function estado(clave) {
        const valor = STOCK[clave];
        return Object.hasOwn(etiquetas, valor) ? valor : 'disponible';
    }
    function claveTarjeta(tarjeta, coleccion, indice) {
        const consulta = tarjeta.querySelector('a[href*="producto="]');
        try {
            const clave = new URL(consulta?.getAttribute('href') || '', location.href).searchParams.get('producto');
            if (clave && clave.startsWith(coleccion + '-') && /^[a-z0-9-]+$/.test(clave)) return clave;
        } catch {}
        return coleccion + '-' + (indice + 1);
    }
    function claveCarrito(p) {
        if (typeof p.claveProducto === 'string') return p.claveProducto;
        // Compatibilidad con carritos anteriores: página:índice:nombre.
        const datos = /^([a-z]+)\.html:(\d+):/.exec(p.id);
        return datos ? datos[1] + '-' + (Number(datos[2]) + 1) : '';
    }
    function precio(texto) {
        const limpio = (texto || '').trim().replace(/\s/g, '');
        if (!/^\$?(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(limpio)) return null;
        const valor = Number(limpio.replace(/[$.]/g, ''));
        return Number.isSafeInteger(valor) && valor <= 999999999 ? valor : null;
    }
    function comparar(a, b, orden) {
        if (orden === 'nombre') return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }) || a.indice - b.indice;
        if (orden === 'precio-asc' || orden === 'precio-desc') {
            // Un producto sin precio no debe aparecer como gratuito.
            if (a.precio === null && b.precio === null) return a.indice - b.indice;
            if (a.precio === null) return 1;
            if (b.precio === null) return -1;
            const diferencia = orden === 'precio-asc' ? a.precio - b.precio : b.precio - a.precio;
            return diferencia || a.indice - b.indice;
        }
        return a.indice - b.indice;
    }
    return { etiquetas, estado, claveTarjeta, claveCarrito, precio, comparar };
})();

/* ==================================================
   DATOS DEL PERFIL DE DEMOSTRACIÓN
   Un solo perfil por navegador, sin autenticación real.
   ================================================== */
const sucrePerfil = (() => {
    const claves = {
        alias: 'sucreDemoPerfil',
        sesion: 'sucreDemoSesion',
        avatar: 'sucreDemoAvatar',
        favoritos: 'sucreDemoFavoritos',
        pedidos: 'sucreDemoPedidos'
    };
    const avatares = { cherry: '🍒', croissant: '🥐', cake: '🍰', flower: '🌷', star: '✦' };
    function leer(clave) {
        try { return localStorage.getItem(clave); } catch { return null; }
    }
    function lista(clave) {
        try {
            const datos = JSON.parse(leer(clave));
            return Array.isArray(datos) ? datos : [];
        } catch { return []; }
    }
    function escribir(clave, valor) {
        try { localStorage.setItem(clave, valor); return true; }
        catch { return false; }
    }
    function alias() { return leer(claves.alias) || ''; }
    function activo() { return !!alias() && leer(claves.sesion) === 'activa'; }
    function avatar() {
        const valor = leer(claves.avatar);
        return Object.hasOwn(avatares, valor) ? valor : 'cherry';
    }
    function cerrar() {
        try { localStorage.removeItem(claves.sesion); return true; } catch { return false; }
    }
    function guardarPerfil(nombre, icono) {
        if (!activo() || !nombre || nombre.length > 32 || !Object.hasOwn(avatares, icono)) return false;
        return escribir(claves.alias, nombre) && escribir(claves.avatar, icono);
    }
    function favoritos() {
        return lista(claves.favoritos).filter(p => p && typeof p.id === 'string'
            && /^[a-z0-9-]+$/.test(p.id) && typeof p.nombre === 'string'
            && ['pasteles.html','cupcakes.html','eclairs.html','boulangerie.html','sorpresas.html'].includes(p.ruta));
    }
    function alternarFavorito(producto) {
        const datos = favoritos();
        const guardado = datos.some(p => p.id === producto.id);
        const nuevos = guardado ? datos.filter(p => p.id !== producto.id) : [...datos, producto];
        if (!escribir(claves.favoritos, JSON.stringify(nuevos))) return null;
        return !guardado;
    }
    function pedidos() {
        return lista(claves.pedidos).filter(p => p && typeof p.id === 'string'
            && Number.isFinite(p.fecha) && Number.isSafeInteger(p.total) && p.total >= 0
            && Array.isArray(p.productos));
    }
    function guardarPedido(carrito, total) {
        if (!activo()) return null; // Las simulaciones de visitantes no se guardan.
        const nuevo = {
            id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
            fecha: Date.now(),
            total,
            productos: carrito.map(p => ({
                nombre: p.nombre,
                cantidad: p.cantidad,
                unidadesBandeja: p.unidadesBandeja || 1,
                precio: p.precio
            }))
        };
        return escribir(claves.pedidos, JSON.stringify([nuevo, ...pedidos()].slice(0, 30)));
    }
    function vaciarPedidos() {
        return activo() && escribir(claves.pedidos, '[]');
    }
    return { alias, activo, avatar, avatares, cerrar, guardarPerfil, favoritos, alternarFavorito,
        pedidos, guardarPedido, vaciarPedidos };
})();

/* ==================================================
   CARRITO DE COMPRAS: comportamiento y almacenamiento
   ================================================== */
/* Carrito de Sucré Cherry. Se ejecuta al cargar el HTML con defer. */
(() => {
    'use strict';
    // 01. Recuperar los productos guardados en el navegador.
    const clave = 'sucreCherryCart';
    const LIMITE = 99;
    // cantidad = bandejas si unidadesBandeja > 1; si no, piezas individuales.
    // precio = importe de UNA bandeja o UNA pieza, según corresponda.
    let bandejasObsoletas = false;
    let productosNoDisponibles = false;
    const esPanaderia = id => id.startsWith('boulangerie.html:');
    const piezasPorCompra = p => Number.isInteger(p.unidadesBandeja) && p.unidadesBandeja > 1 && p.unidadesBandeja <= 100 ? p.unidadesBandeja : 1;
    const piezasTotales = p => p.cantidad * piezasPorCompra(p);
    const totalUnidades = productos => productos.reduce((suma, p) => suma + piezasTotales(p), 0);
    const textoBandejas = n => n + (n === 1 ? ' bandeja' : ' bandejas');
    const textoUnidades = n => n + (n === 1 ? ' unidad' : ' unidades');

    function recuperarCarrito() {
        try {
            const datos = JSON.parse(localStorage.getItem(clave));
            if (Array.isArray(datos)) return datos.filter(p => p && typeof p.id === 'string' && typeof p.nombre === 'string' && Number.isSafeInteger(p.precio) && p.precio >= 0 && p.precio <= 999999999 && Number.isSafeInteger(p.cantidad) && p.cantidad > 0)
                // Los artículos antiguos de panadería se vendían sueltos.
                // No convertirlos automáticamente en bandejas ni aumentar su precio.
                .filter(p => {
                    const antiguo = esPanaderia(p.id) && piezasPorCompra(p) === 1;
                    if (antiguo) bandejasObsoletas = true;
                    return !antiguo;
                })
                .filter(p => {
                    const disponible = sucreCatalogo.estado(sucreCatalogo.claveCarrito(p)) === 'disponible';
                    if (!disponible) productosNoDisponibles = true;
                    return disponible;
                })
                .map(p => ({ ...p, claveProducto: sucreCatalogo.claveCarrito(p), cantidad: Math.min(LIMITE, p.cantidad), unidadesBandeja: esPanaderia(p.id) ? piezasPorCompra(p) : 1 }));
        } catch (error) { console.warn('Carrito no recuperado', error); }
        return [];
    }
    let carrito = recuperarCarrito();
    const checkout = document.querySelector('#checkout');
    let pedidoFinalizado = false;

    // Leer solo precios en pesos chilenos, no concatenar varios importes.
    function leerPrecio(texto) {
        const limpio = (texto || '').trim().replace(/\s/g, '');
        if (!/^\$?(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(limpio)) return NaN;
        const precio = Number(limpio.replace(/[$.]/g, ''));
        return precio <= 999999999 ? precio : NaN;
    }
    const categorias = {
        'pasteles.html': 'Pasteles',
        'cupcakes.html': 'Cupcakes',
        'eclairs.html': 'Éclairs',
        'boulangerie.html': 'Boulangerie',
        'sorpresas.html': 'La Boîte Surprise'
    };
    function categoriaDe(p) {
        return categorias[p.id.split(':')[0]] || 'Colección';
    }

    // 02. Crear el botón automáticamente en el encabezado existente.
    const cuenta = document.querySelector('.account');
    if (!cuenta) return;
    if (!cuenta.querySelector('.cart-button')) {
        cuenta.insertAdjacentHTML('afterbegin', '<button type="button" class="cart-button" aria-controls="cart-panel" aria-expanded="false"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg> Carrito <span class="cart-count" hidden>0</span></button>');
    }
    const boton = cuenta.querySelector('.cart-button');
    boton.setAttribute('aria-haspopup', 'dialog');

    // 03. Crear el panel lateral, sin editar las otras secciones del HTML.
    document.body.insertAdjacentHTML('beforeend', `
        <div class="cart-overlay" aria-hidden="true"></div>
        <aside class="cart-panel" id="cart-panel" role="dialog" aria-modal="true" aria-label="Tu pedido" inert>
            <div class="cart-header"><h2>Tu pedido</h2><button type="button" class="cart-close" aria-label="Cerrar carrito">×</button></div>
            <div class="cart-items"></div>
            <div class="cart-footer">
                <div class="cart-total"><span>Total</span><strong aria-live="polite" aria-atomic="true">$0</strong></div>
                <button type="button" class="cart-confirm">Finalizar pedido</button>
                <p class="cart-status" role="status"></p>
            </div>
        </aside>`);
    const panel = document.querySelector('.cart-panel');
    const fondo = document.querySelector('.cart-overlay');
    const lista = panel.querySelector('.cart-items');
    const cerrar = panel.querySelector('.cart-close');
    const confirmar = panel.querySelector('.cart-confirm');
    const estado = panel.querySelector('.cart-status');
    if (checkout) confirmar.textContent = 'Volver al resumen';
    let focoAnterior;
    let overflowAnterior;
    let bloqueados = [];

    // 04. Abrir y cerrar el panel.
    function abrirCarrito() {
        if (panel.classList.contains('active')) return;
        focoAnterior = document.activeElement;
        overflowAnterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        bloqueados = [...document.body.children].filter(el => el !== panel && el !== fondo && !el.inert && !['SCRIPT','STYLE'].includes(el.tagName));
        bloqueados.forEach(el => el.inert = true);
        panel.inert = false;
        panel.classList.add('active');
        fondo.classList.add('active');
        boton.setAttribute('aria-expanded', 'true');
        cerrar.focus();
    }
    function cerrarCarrito() {
        if (!panel.classList.contains('active')) return;
        panel.classList.remove('active');
        fondo.classList.remove('active');
        panel.inert = true;
        bloqueados.forEach(el => el.inert = false);
        document.body.style.overflow = overflowAnterior;
        boton.setAttribute('aria-expanded', 'false');
        focoAnterior?.focus();
    }
    boton.addEventListener('click', abrirCarrito);
    cerrar.addEventListener('click', cerrarCarrito);
    fondo.addEventListener('click', cerrarCarrito);
    // Mantener el foco dentro del carrito mientras está abierto.
    document.addEventListener('keydown', e => {
        if (!panel.classList.contains('active')) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            cerrarCarrito();
            return;
        }
        if (e.key !== 'Tab') return;
        const controles = [...panel.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')]
            .filter(el => el.tabIndex >= 0 && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
        const primero = controles[0];
        const ultimo = controles[controles.length - 1];
        if (!primero) return;
        if (!panel.contains(document.activeElement) || (e.shiftKey && document.activeElement === primero) ||
            (!e.shiftKey && document.activeElement === ultimo)) {
            e.preventDefault();
            (e.shiftKey ? ultimo : primero).focus();
        }
    });

    // Aviso visual y accesible, sin abrir el panel del carrito.
    const aviso = document.createElement('div');
    aviso.className = 'cart-toast';
    aviso.setAttribute('role', 'status');
    aviso.setAttribute('aria-live', 'polite');
    aviso.setAttribute('aria-atomic', 'true');
    document.body.appendChild(aviso);
    let temporizadorAviso;
    let contextoAudio;

    // Sonido original tipo "boing", sin descargar ningún audio externo.
    function sonidoCarrito() {
        try {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if (!Audio) return;
            contextoAudio ||= new Audio();
            const ctx = contextoAudio;
            const tocar = () => {
                const t = ctx.currentTime;
                const nota = ctx.createOscillator();
                const volumen = ctx.createGain();
                nota.type = 'sine';
                nota.frequency.setValueAtTime(360, t);
                nota.frequency.exponentialRampToValueAtTime(760, t + .08);
                nota.frequency.exponentialRampToValueAtTime(240, t + .23);
                volumen.gain.setValueAtTime(.001, t);
                volumen.gain.exponentialRampToValueAtTime(.09, t + .025);
                volumen.gain.exponentialRampToValueAtTime(.001, t + .25);
                nota.connect(volumen).connect(ctx.destination);
                nota.start(t);
                nota.stop(t + .26);
            };
            if (ctx.state === 'suspended') ctx.resume().then(tocar).catch(() => {});
            else tocar();
        } catch (error) { /* El carrito funciona aunque no haya audio. */ }
    }

    function mostrarAviso(nombre, cantidad) {
        aviso.textContent = `✓ Añadido: ${nombre}. ${textoUnidades(cantidad)} en tu carrito.`;
        aviso.classList.add('show');
        clearTimeout(temporizadorAviso);
        temporizadorAviso = setTimeout(() => aviso.classList.remove('show'), 2600);
        boton.classList.remove('cart-bounce');
        void boton.offsetWidth; // Reiniciar la animación con cada clic.
        boton.classList.add('cart-bounce');
        sonidoCarrito();
    }

    // 05. Detectar las tarjetas que ya tienen nombre, precio e imagen.
    // No es necesario escribir un botón nuevo en cada tarjeta.
    document.querySelectorAll('.product').forEach((tarjeta, i) => {
        const visual = tarjeta.querySelector('.product-visual');
        const imagen = visual?.querySelector('img');
        const nombre = tarjeta.querySelector('h3')?.textContent.trim();
        const textoPrecio = tarjeta.querySelector('.price')?.textContent;
        const precio = leerPrecio(textoPrecio);
        const unidadesBandeja = Number(tarjeta.dataset.unidadesBandeja || 1);
        const esBandeja = unidadesBandeja > 1;
        const coleccion = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
        const claveProducto = sucreCatalogo.claveTarjeta(tarjeta, coleccion, i);
        const stock = sucreCatalogo.estado(claveProducto);
        if (!visual || !nombre || !Number.isSafeInteger(precio) || !Number.isInteger(unidadesBandeja) || unidadesBandeja < 1 || unidadesBandeja > 100) return;
        // Boulangerie se vende exclusivamente en bandejas.
        if (coleccion === 'boulangerie' && !esBandeja) return;
        // Permitir comprar productos incluso si su foto todavía está pendiente.
        let agregar = tarjeta.querySelector('.add-to-cart');
        if (!agregar) {
            agregar = document.createElement('button');
            agregar.type = 'button';
            agregar.className = 'add-to-cart';
            agregar.textContent = '+ Añadir';
            const selectorPan = tarjeta.querySelector('.bakery-quantity');
            if (selectorPan) selectorPan.after(agregar);
            else visual.appendChild(agregar);
        }
        // Un producto agotado o temporal no se puede añadir al carrito.
        if (stock !== 'disponible') {
            agregar.disabled = true;
            agregar.textContent = stock === 'agotado' ? 'Agotado' : 'No disponible';
            agregar.setAttribute('aria-label', sucreCatalogo.etiquetas[stock] + ': ' + nombre);
            tarjeta.querySelectorAll('.bakery-stepper button').forEach(b => b.disabled = true);
            return;
        }
        // El selector de panadería cuenta bandejas enteras, no piezas sueltas.
        const selector = tarjeta.querySelector('.bakery-quantity');
        const salida = selector?.querySelector('.bakery-count');
        const unidadesSalida = selector?.querySelector('.bakery-units');
        let cantidadElegida = 1;
        if (selector && salida && selector.querySelector('[data-step="-1"]') && selector.querySelector('[data-step="1"]')) {
            const menos = selector.querySelector('[data-step="-1"]');
            const mas = selector.querySelector('[data-step="1"]');
            function actualizarSelector() {
                salida.textContent = cantidadElegida;
                menos.disabled = cantidadElegida <= 1;
                mas.disabled = cantidadElegida >= LIMITE;
                if (unidadesSalida) unidadesSalida.textContent = textoUnidades(cantidadElegida * unidadesBandeja);
                agregar.setAttribute('aria-label', esBandeja
                    ? `Añadir ${textoBandejas(cantidadElegida)} de ${nombre}, ${textoUnidades(cantidadElegida * unidadesBandeja)}`
                    : `Añadir ${cantidadElegida} de ${nombre}`);
            }
            menos.addEventListener('click', () => {
                cantidadElegida = Math.max(1, cantidadElegida - 1);
                actualizarSelector();
            });
            mas.addEventListener('click', () => {
                cantidadElegida = Math.min(LIMITE, cantidadElegida + 1);
                actualizarSelector();
            });
            actualizarSelector();
        } else {
            agregar.setAttribute('aria-label', 'Añadir ' + nombre);
        }
        agregar.addEventListener('click', () => {
            if (sucreCatalogo.estado(claveProducto) !== 'disponible') return;
            const id = location.pathname.split('/').pop() + ':' + i + ':' + nombre;
            const existente = carrito.find(p => p.id === id);
            const cantidadDisponible = Math.max(0, LIMITE - (existente?.cantidad || 0));
            const cantidadAñadida = Math.min(cantidadElegida, cantidadDisponible);
            if (!cantidadAñadida) {
                aviso.textContent = 'Máximo de ' + LIMITE + (esBandeja ? ' bandejas' : ' unidades') + ' por producto.';
                aviso.classList.add('show');
                clearTimeout(temporizadorAviso);
                temporizadorAviso = setTimeout(() => aviso.classList.remove('show'), 2600);
                return;
            }
            if (existente) {
                existente.cantidad += cantidadAñadida;
                existente.claveProducto = claveProducto;
                existente.precio = precio;
                existente.unidadesBandeja = unidadesBandeja;
                existente.imagen = imagen?.getAttribute('src') || '';
            } else carrito.push({id, claveProducto, nombre, precio, imagen:imagen?.getAttribute('src') || '', cantidad:cantidadAñadida, unidadesBandeja});
            actualizar();
            const añadido = esBandeja
                ? `${textoBandejas(cantidadAñadida)} de ${nombre} (${textoUnidades(cantidadAñadida * unidadesBandeja)})`
                : `${cantidadAñadida} × ${nombre}`;
            mostrarAviso(añadido, totalUnidades(carrito));

            // Confirmación visible en el propio botón, sin impedir nuevos clics.
            agregar.textContent = '✓ Añadido';
            agregar.classList.add('cart-added');
            clearTimeout(agregar.cartTimer);
            agregar.cartTimer = setTimeout(() => {
                agregar.textContent = '+ Añadir';
                agregar.classList.remove('cart-added');
            }, 1100);
        });
    });

    // 06. Mostrar los productos, cantidades y total en pesos chilenos.
    const formato = new Intl.NumberFormat('es-CL', {style:'currency', currency:'CLP'});
    function actualizar() {
        lista.replaceChildren();
        estado.textContent = '';
        let total = 0, unidades = 0;
        if (!carrito.length) lista.innerHTML = '<p class="cart-empty"><strong>Tu carrito está vacío.</strong>Siempre hay espacio para algo dulce.</p>';
        carrito.forEach(p => {
            total += p.precio * p.cantidad;
            unidades += piezasTotales(p);
            const fila = document.createElement('div');
            fila.className = 'cart-item';
            fila.innerHTML = '<img alt=""><div class="cart-item-info"><h4></h4><p></p></div><div class="cart-quantity"><button type="button" aria-label="Quitar una unidad">−</button><span class="cart-unit-count"></span><button type="button" aria-label="Añadir una unidad">+</button><small class="cart-unit-label"></small></div>';
            const foto = fila.querySelector('img');
            if (p.imagen) {
                foto.src = p.imagen;
                foto.alt = p.nombre;
                foto.addEventListener('error', () => foto.hidden = true, { once: true });
            } else foto.hidden = true;
            fila.querySelector('h4').textContent = p.nombre;

            // Mostrar la colección encima del nombre, incluso en pedidos guardados.
            const categoria = document.createElement('span');
            categoria.className = 'cart-category';
            categoria.textContent = categoriaDe(p);
            fila.querySelector('h4').before(categoria);

            fila.querySelector('p').textContent = formato.format(p.precio * p.cantidad);
            const esBandeja = piezasPorCompra(p) > 1;
            if (esBandeja || p.cantidad > 1) {
                const unitario = document.createElement('small');
                unitario.className = 'cart-unit-price';
                unitario.textContent = formato.format(p.precio) + (esBandeja ? ' / bandeja' : ' c/u');
                fila.querySelector('.cart-item-info').append(unitario);
            }
            // En panadería el + y el − suman o quitan una bandeja completa.
            fila.querySelector('.cart-unit-count').textContent = p.cantidad;
            fila.querySelector('.cart-unit-label').textContent = esBandeja
                ? (p.cantidad === 1 ? 'Bandeja' : 'Bandejas') + ' · ' + textoUnidades(piezasTotales(p))
                : (p.cantidad === 1 ? 'Unidad' : 'Unidades');
            const [menos, mas] = fila.querySelectorAll('button');
            menos.setAttribute('aria-label', 'Quitar una ' + (esBandeja ? 'bandeja' : 'unidad') + ' de ' + p.nombre);
            mas.setAttribute('aria-label', 'Añadir una ' + (esBandeja ? 'bandeja' : 'unidad') + ' de ' + p.nombre);
            mas.disabled = p.cantidad >= LIMITE;
            function cambiarCantidad(paso) {
                const indice = carrito.indexOf(p);
                p.cantidad = Math.min(LIMITE, p.cantidad + paso);
                carrito = carrito.filter(x => x.cantidad > 0);
                actualizar();
                // Mantener el foco en el control de cantidad después de actualizar.
                const nuevaFila = lista.querySelectorAll('.cart-item')[indice];
                const controles = nuevaFila?.querySelectorAll('button');
                const siguiente = controles?.[paso > 0 ? 1 : 0];
                if (siguiente && !siguiente.disabled) siguiente.focus();
                else if (controles?.[0]) controles[0].focus();
                else cerrar.focus();
            }
            menos.onclick = () => cambiarCantidad(-1);
            mas.onclick = () => cambiarCantidad(1);
            lista.appendChild(fila);
        });
        const totalVisible = panel.querySelector('.cart-total strong');
        const totalFormateado = formato.format(total);
        if (totalVisible.textContent !== totalFormateado) totalVisible.textContent = totalFormateado;
        const contador = boton.querySelector('.cart-count');
        if (contador) { contador.textContent = unidades; contador.hidden = unidades === 0; }
        boton.setAttribute('aria-label', 'Carrito: ' + textoUnidades(unidades));
        confirmar.disabled = unidades === 0;
        renderizarPedido();
        try { localStorage.setItem(clave, JSON.stringify(carrito)); } catch (error) { console.warn('Carrito no guardado', error); }
        if (bandejasObsoletas || productosNoDisponibles) {
            const mensajes = [];
            if (bandejasObsoletas) mensajes.push('Boulangerie ahora se vende por bandejas. Vuelve a añadir los productos de panadería anteriores.');
            if (productosNoDisponibles) mensajes.push('Se retiraron del carrito los productos que ya no están disponibles.');
            bandejasObsoletas = false;
            productosNoDisponibles = false;
            aviso.textContent = mensajes.join(' ');
            aviso.classList.add('show');
            clearTimeout(temporizadorAviso);
            temporizadorAviso = setTimeout(() => aviso.classList.remove('show'), 6000);
        }
    }
    // 07. Finalización del pedido: solo demostración académica.
    confirmar.addEventListener('click', () => {
        if (!carrito.length) return;
        if (checkout) {
            cerrarCarrito();
            const titulo = document.querySelector('#checkout-title');
            titulo?.focus({ preventScroll: true });
            titulo?.scrollIntoView({ block: 'start' });
        } else {
            try {
                localStorage.setItem(clave, JSON.stringify(carrito));
                location.href = 'pedido.html';
            } catch {
                estado.textContent = 'No se pudo guardar el carrito. Revisa los permisos del navegador.';
            }
        }
    });

    // Resumen dinámico de pedido.html; las otras páginas no cambian.
    function renderizarPedido() {
        if (!checkout) return;
        const filas = checkout.querySelector('#checkout-items');
        const vacio = checkout.querySelector('#checkout-empty');
        const contenido = checkout.querySelector('#checkout-content');
        const exito = checkout.querySelector('#checkout-success');
        filas.replaceChildren();
        for (const p of carrito) {
            const fila = document.createElement('li');
            fila.className = 'checkout-item';
            const info = document.createElement('div');
            const categoria = document.createElement('span');
            categoria.className = 'cart-category';
            categoria.textContent = categoriaDe(p);
            const nombre = document.createElement('h3');
            nombre.textContent = p.nombre;
            const detalle = document.createElement('small');
            detalle.textContent = piezasPorCompra(p) > 1
                ? textoBandejas(p.cantidad) + ' · ' + textoUnidades(piezasTotales(p)) + ' · ' + formato.format(p.precio) + '/bandeja'
                : p.cantidad + ' × ' + formato.format(p.precio);
            info.append(categoria, nombre, detalle);
            const precio = document.createElement('strong');
            precio.textContent = formato.format(p.precio * p.cantidad);
            fila.append(info, precio);
            filas.append(fila);
        }
        const total = carrito.reduce((s, p) => s + p.precio * p.cantidad, 0);
        const unidades = totalUnidades(carrito);
        checkout.querySelector('#checkout-total').textContent = formato.format(total);
        checkout.querySelector('#checkout-count').textContent = textoUnidades(unidades);
        const hayProductos = carrito.length > 0;
        contenido.hidden = !hayProductos;
        vacio.hidden = hayProductos || pedidoFinalizado;
        exito.hidden = !pedidoFinalizado || hayProductos;
    }
    if (checkout) {
        checkout.querySelector('#checkout-edit').addEventListener('click', abrirCarrito);
        checkout.querySelector('#checkout-confirm').addEventListener('click', () => {
            if (!carrito.length || pedidoFinalizado) return;
            const total = carrito.reduce((s, p) => s + p.precio * p.cantidad, 0);
            try {
                localStorage.setItem(clave, '[]');
            } catch {
                checkout.querySelector('#checkout-status').textContent = 'No se ha podido completar la simulación. Revisa los permisos del navegador.';
                return;
            }
            // Registrar solamente simulaciones confirmadas con un perfil activo.
            const guardado = sucrePerfil.guardarPedido(carrito, total);
            pedidoFinalizado = true;
            carrito = [];
            checkout.querySelector('#checkout-success-total').textContent = 'Total simulado: ' + formato.format(total)
                + (guardado === false ? ' · No se pudo guardar el historial.' : '');
            actualizar();
            checkout.querySelector('#checkout-success').focus();
        });
    }
    // Actualizar si se modifica el carrito en otra pestaña o al volver atrás.
    window.addEventListener('storage', e => {
        if (e.key === clave || e.key === null) {
            carrito = recuperarCarrito();
            pedidoFinalizado = false;
            actualizar();
        }
    });
    window.addEventListener('pageshow', e => {
        if (e.persisted) {
            carrito = recuperarCarrito();
            pedidoFinalizado = false;
            actualizar();
        }
    });
    actualizar();
})();

/* ==================================================
   CUENTAS DE DEMOSTRACIÓN: no es autenticación real
   Solo se guarda un alias ficticio y el estado de sesión.
   ================================================== */
(() => {
    const clavePerfil = 'sucreDemoPerfil';
    const claveSesion = 'sucreDemoSesion';
    const formulario = document.querySelector('form[data-cuenta-demo]');
    const panel = document.querySelector('.account-dropdown');
    let perfil = null;
    try { perfil = localStorage.getItem(clavePerfil); } catch {}
    // Mostrar el perfil activo en el menú de usuario.
    if (panel && sucrePerfil.activo()) {
        const titulo = document.createElement('strong');
        titulo.textContent = 'Mi cuenta (demo)';
        const saludo = document.createElement('p');
        const ir = document.createElement('a');
        ir.href = 'perfil.html';
        ir.className = 'button';
        ir.textContent = 'Ver mi perfil';
        const salir = document.createElement('button');
        salir.type = 'button';
        salir.className = 'login-button';
        salir.textContent = 'Cerrar sesión';
        salir.addEventListener('click', () => {
            if (sucrePerfil.cerrar()) {
                if (document.querySelector('#profile')) location.href = 'index.html';
                else location.reload();
            } else saludo.textContent = 'No se pudo cerrar la sesión local.';
        });
        function actualizarCuenta() {
            saludo.textContent = '¡Hola, ' + sucrePerfil.alias() + '!';
            const icono = document.querySelector('.account-icon');
            if (icono) {
                const avatar = document.createElement('span');
                avatar.className = 'profile-avatar-mini';
                avatar.setAttribute('aria-hidden', 'true');
                avatar.textContent = sucrePerfil.avatares[sucrePerfil.avatar()];
                icono.replaceChildren(avatar);
            }
        }
        panel.replaceChildren(titulo, saludo, ir, salir);
        actualizarCuenta();
        document.addEventListener('sucre-perfil-actualizado', actualizarCuenta);
    }
    if (!formulario) return;
    formulario.addEventListener('submit', e => {
        e.preventDefault();
        const estado = formulario.querySelector('.status');
        try {
            if (formulario.dataset.cuentaDemo === 'registro') {
                const alias = formulario.querySelector('#username').value.trim();
                if (!alias || alias.length > 32) { estado.textContent = 'Escribe un alias ficticio de hasta 32 caracteres.'; return; }
                localStorage.setItem(clavePerfil, alias);
            } else if (!perfil) {
                estado.textContent = 'Primero crea un perfil de demostración en este navegador.';
                return;
            }
            localStorage.setItem(claveSesion, 'activa');
            location.href = 'index.html';
        } catch {
            estado.textContent = 'No se pudo guardar la sesión local. Comprueba los permisos del navegador.';
        }
    });
})();

/* ==================================================
   BUSCADOR GLOBAL: nombres, sabores y colecciones
   ================================================== */
(() => {
    const cabecera = document.querySelector('.header');
    const cuenta = cabecera?.querySelector('.account');
    const menu = cabecera?.querySelector('#menu');
    if (!cuenta || !menu) return; // La carta digital conserva su propio menú.

    const colecciones = [
        { clave: 'pasteles', nombre: 'Pasteles' },
        { clave: 'cupcakes', nombre: 'Cupcakes' },
        { clave: 'eclairs', nombre: 'Éclairs' },
        { clave: 'boulangerie', nombre: 'Boulangerie' },
        { clave: 'sorpresas', nombre: 'Cajas sorpresa' }
    ];
    const pagina = location.pathname.split('/').pop() || 'index.html';
    const coleccionActual = colecciones.find(c => c.clave + '.html' === pagina);

    // Ignorar diferencias entre mayúsculas, tildes y espacios.
    function normalizar(texto) {
        return String(texto || '').normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    }
    function claveProducto(tarjeta, coleccion, indice) {
        const consulta = tarjeta.querySelector('a[href*="producto="]');
        try {
            const clave = new URL(consulta?.getAttribute('href') || '', location.href).searchParams.get('producto');
            if (clave && clave.startsWith(coleccion + '-') && /^[a-z0-9-]+$/.test(clave)) return clave;
        } catch {}
        return coleccion + '-' + (indice + 1);
    }

    // Anclas automáticas: no hace falta editar cada archivo HTML.
    if (coleccionActual) {
        document.querySelectorAll('.product').forEach((tarjeta, indice) => {
            const clave = claveProducto(tarjeta, coleccionActual.clave, indice);
            tarjeta.dataset.searchKey = clave;
            if (!tarjeta.id) tarjeta.id = 'producto-' + clave;
        });
    }
    function irAlProducto() {
        if (!location.hash.startsWith('#producto-')) return;
        const clave = location.hash.slice('#producto-'.length);
        document.dispatchEvent(new CustomEvent('sucre-mostrar-producto', { detail: clave }));
        const tarjeta = [...document.querySelectorAll('[data-search-key]')]
            .find(el => el.dataset.searchKey === clave);
        if (!tarjeta) return;
        tarjeta.classList.add('visible');
        tarjeta.tabIndex = -1;
        tarjeta.focus({ preventScroll: true });
        tarjeta.scrollIntoView({ block: 'start' });
    }
    if (location.hash.startsWith('#producto-')) {
        requestAnimationFrame(irAlProducto);
        window.addEventListener('load', irAlProducto, { once: true });
    }
    window.addEventListener('hashchange', irAlProducto);

    // Un índice básico permite buscar incluso sin Live Server.
    // Si los HTML se pueden leer, se actualiza con los nombres y precios reales.
    function indiceBasico(coleccion) {
        return Object.entries(products)
            .filter(([clave]) => clave.startsWith(coleccion.clave + '-'))
            .map(([clave, nombre]) => ({
                clave, nombre, categoria: coleccion.nombre,
                ruta: coleccion.clave + '.html',
                descripcion: '', precio: '', bandeja: 0
            }));
    }
    function leerCatalogo(doc, coleccion) {
        return [...doc.querySelectorAll('.product')].map((tarjeta, indice) => {
            const clave = claveProducto(tarjeta, coleccion.clave, indice);
            const titulo = tarjeta.querySelector('.product-info h3, h3')?.textContent.trim();
            return {
                clave, nombre: titulo || products[clave] || '',
                categoria: coleccion.nombre, ruta: coleccion.clave + '.html',
                descripcion: [...tarjeta.querySelectorAll('.product-info p:not(.price)')]
                    .map(p => p.textContent.trim()).join(' ') + ' ' + (products[clave] || ''),
                precio: tarjeta.querySelector('.price')?.textContent.trim() || '',
                bandeja: Number(tarjeta.dataset.unidadesBandeja || 0)
            };
        }).filter(p => p.nombre);
    }
    const indice = new Map(colecciones.map(c => [c.clave, indiceBasico(c)]));
    if (coleccionActual) {
        const datos = leerCatalogo(document, coleccionActual);
        if (datos.length) indice.set(coleccionActual.clave, datos);
    }
    let cargando = false;
    let cargaTerminada = false;
    let consultaActual = '';
    let origen = null;
    let overflow = '';

    // Lupa en el encabezado; en teléfonos muy estrechos aparece en el menú.
    function crearBoton(esMovil) {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = esMovil ? 'search-mobile' : 'search-toggle';
        boton.setAttribute('aria-label', 'Buscar productos');
        boton.setAttribute('aria-haspopup', 'dialog');
        boton.setAttribute('aria-controls', 'search-dialog');
        boton.title = 'Buscar productos';
        boton.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>' + (esMovil ? '<span>Buscar</span>' : '');
        boton.addEventListener('click', abrirBuscador);
        return boton;
    }
    cuenta.prepend(crearBoton(false));
    menu.append(crearBoton(true));

    // Ventana accesible: Escape cierra, Tab permanece dentro del diálogo.
    const dialogo = document.createElement('dialog');
    dialogo.id = 'search-dialog';
    dialogo.className = 'search-dialog';
    dialogo.setAttribute('aria-labelledby', 'search-title');
    dialogo.innerHTML = `
        <div class="search-heading">
            <h2 id="search-title">Buscar productos</h2>
            <button type="button" class="search-close" aria-label="Cerrar buscador">×</button>
        </div>
        <label for="search-input" class="search-label">¿Qué te apetece?</label>
        <div class="search-field">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
            <input id="search-input" type="search" placeholder="Chocolate, vainilla, croissant…" autocomplete="off">
        </div>
        <p class="search-status" role="status" aria-live="polite"></p>
        <ul class="search-results" aria-label="Resultados de búsqueda"></ul>`;
    document.body.append(dialogo);
    const campo = dialogo.querySelector('#search-input');
    const resultados = dialogo.querySelector('.search-results');
    const estado = dialogo.querySelector('.search-status');

    function abrirBuscador(evento) {
        if (dialogo.open) return;
        origen = evento.currentTarget;
        overflow = document.body.style.overflow;
        dialogo.showModal();
        document.body.style.overflow = 'hidden';
        campo.value = '';
        consultaActual = '';
        mostrarResultados();
        campo.focus();
        cargarCatalogos();
    }
    dialogo.querySelector('.search-close').addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('close', () => {
        document.body.style.overflow = overflow;
        origen?.focus();
    });
    dialogo.addEventListener('click', evento => {
        if (evento.target !== dialogo) return;
        const r = dialogo.getBoundingClientRect();
        if (evento.clientX < r.left || evento.clientX > r.right ||
            evento.clientY < r.top || evento.clientY > r.bottom) dialogo.close();
    });

    async function cargarCatalogos() {
        if (cargaTerminada || cargando) return;
        cargando = true;
        mostrarResultados();
        await Promise.all(colecciones.map(async coleccion => {
            if (coleccionActual?.clave === coleccion.clave) return;
            try {
                const respuesta = await fetch(coleccion.clave + '.html', { signal: AbortSignal.timeout(5000) });
                if (!respuesta.ok) return;
                const doc = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
                const datos = leerCatalogo(doc, coleccion);
                if (datos.length) indice.set(coleccion.clave, datos);
            } catch {
                // Si no hay servidor, seguimos usando el índice de nombres.
            }
        }));
        cargando = false;
        cargaTerminada = true;
        if (dialogo.open) mostrarResultados();
    }

    function mostrarResultados() {
        const palabras = normalizar(consultaActual).split(/\s+/).filter(Boolean);
        resultados.replaceChildren();
        if (!palabras.length) {
            estado.textContent = 'Busca por nombre, sabor o colección.';
            return;
        }
        const coincidencias = [...indice.values()].flat().filter(p => {
            const texto = normalizar(p.nombre + ' ' + p.descripcion + ' ' + p.categoria);
            return palabras.every(palabra => texto.includes(palabra));
        });
        estado.textContent = coincidencias.length
            ? coincidencias.length + (coincidencias.length === 1 ? ' producto encontrado' : ' productos encontrados') + (cargando ? '…' : '.')
            : (cargando ? 'Buscando en las colecciones…' : 'No encontramos productos. Prueba con otro término.');

        coincidencias.forEach(p => {
            const fila = document.createElement('li');
            const enlace = document.createElement('a');
            enlace.href = p.ruta + '#producto-' + p.clave;
            enlace.className = 'search-result';
            const datos = document.createElement('span');
            const categoria = document.createElement('small');
            categoria.className = 'search-category';
            categoria.textContent = p.categoria;
            const nombre = document.createElement('strong');
            nombre.textContent = p.nombre;
            datos.append(categoria, nombre);
            if (p.bandeja > 1) {
                const unidades = document.createElement('small');
                unidades.className = 'search-pack';
                unidades.textContent = p.bandeja + ' unidades por bandeja';
                datos.append(unidades);
            }
            const stock = sucreCatalogo.estado(p.clave);
            if (stock !== 'disponible') {
                const etiqueta = document.createElement('small');
                etiqueta.className = 'stock-label stock-' + stock;
                etiqueta.textContent = sucreCatalogo.etiquetas[stock];
                datos.append(etiqueta);
            }
            const precio = document.createElement('span');
            precio.className = 'search-price';
            precio.textContent = p.precio || 'Ver ↗';
            enlace.append(datos, precio);
            enlace.addEventListener('click', () => {
                dialogo.close();
                if (p.ruta === pagina) {
                    // También funciona si se pulsa nuevamente el mismo resultado.
                    setTimeout(irAlProducto, 0);
                }
            });
            fila.append(enlace);
            resultados.append(fila);
        });
    }
    campo.addEventListener('input', () => {
        consultaActual = campo.value;
        mostrarResultados();
    });
    campo.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            const primerResultado = resultados.querySelector('a');
            if (primerResultado) {
                e.preventDefault();
                primerResultado.click();
            }
        }
    });
})();


/* ==================================================
   FAVORITOS Y PÁGINA MI PERFIL
   ================================================== */
(() => {
    const categorias = {
        'pasteles.html': 'Pasteles',
        'cupcakes.html': 'Cupcakes',
        'eclairs.html': 'Éclairs',
        'boulangerie.html': 'Boulangerie',
        'sorpresas.html': 'Cajas sorpresa'
    };
    const pagina = location.pathname.split('/').pop();
    const botones = [];
    const aviso = document.createElement('div');
    aviso.className = 'sucre-sr-only';
    aviso.setAttribute('role', 'status');
    document.body.append(aviso);

    // Corazón de favoritos en las tarjetas. No altera sus imágenes ni precios.
    if (categorias[pagina]) {
        document.querySelectorAll('.product[data-search-key]').forEach(tarjeta => {
            const nombre = tarjeta.querySelector('h3')?.textContent.trim();
            const imagen = tarjeta.querySelector('.product-visual');
            if (!nombre || !imagen) return;
            const producto = { id: tarjeta.dataset.searchKey, nombre, ruta: pagina };
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'favorite-toggle';
            boton.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>';
            function actualizar() {
                const guardado = sucrePerfil.favoritos().some(p => p.id === producto.id);
                boton.setAttribute('aria-pressed', String(guardado));
                boton.setAttribute('aria-label', (guardado ? 'Quitar de favoritos: ' : 'Guardar en favoritos: ') + nombre);
                boton.title = guardado ? 'Quitar de favoritos' : 'Guardar en favoritos';
            }
            boton.addEventListener('click', () => {
                const guardado = sucrePerfil.alternarFavorito(producto);
                if (guardado === null) { aviso.textContent = 'No se pudo guardar el favorito.'; return; }
                actualizar();
                boton.classList.remove('favorite-pop');
                void boton.offsetWidth;
                boton.classList.add('favorite-pop');
                aviso.textContent = nombre + (guardado ? ' guardado en favoritos.' : ' eliminado de favoritos.');
            });
            imagen.append(boton);
            botones.push(actualizar);
            actualizar();
        });
    }

    // Un acceso al perfil desde el pie de las páginas de la tienda.
    document.querySelectorAll('.footer-grid > div').forEach(grupo => {
        if (grupo.querySelector('h3')?.textContent.trim() !== 'Tu cuenta' ||
            grupo.querySelector('a[href="perfil.html"]')) return;
        const a = document.createElement('a');
        a.href = 'perfil.html';
        a.textContent = 'Mi perfil';
        grupo.querySelector('h3').after(a);
    });

    const perfil = document.querySelector('#profile');
    if (!perfil) {
        window.addEventListener('storage', () => botones.forEach(actualizar => actualizar()));
        return;
    }

    const $ = selector => perfil.querySelector(selector);
    const formato = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
    const fechas = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' });
    const aliasInput = $('#profile-alias');
    const estado = $('#profile-status');

    function mostrarSesion() {
        const activa = sucrePerfil.activo();
        $('#profile-content').hidden = !activa;
        $('#profile-guest').hidden = activa;
        if (!activa) return;
        aliasInput.value = sucrePerfil.alias();
        $('#profile-greeting').textContent = '¡Hola, ' + sucrePerfil.alias() + '!';
        const avatar = sucrePerfil.avatar();
        $('#profile-avatar-preview').textContent = sucrePerfil.avatares[avatar];
        perfil.querySelectorAll('input[name="avatar"]').forEach(radio => radio.checked = radio.value === avatar);
        mostrarFavoritos();
        mostrarPedidos();
    }
    $('#profile-form').addEventListener('change', e => {
        if (e.target.name === 'avatar' && Object.hasOwn(sucrePerfil.avatares, e.target.value)) {
            $('#profile-avatar-preview').textContent = sucrePerfil.avatares[e.target.value];
        }
    });
    $('#profile-form').addEventListener('submit', e => {
        e.preventDefault();
        const nombre = aliasInput.value.trim();
        const avatar = perfil.querySelector('input[name="avatar"]:checked')?.value;
        if (!nombre || nombre.length > 32) {
            estado.textContent = 'Escribe un alias ficticio de hasta 32 caracteres.';
            return;
        }
        if (!sucrePerfil.guardarPerfil(nombre, avatar)) {
            estado.textContent = 'No se pudo guardar el perfil.';
            return;
        }
        mostrarSesion();
        document.dispatchEvent(new Event('sucre-perfil-actualizado'));
        estado.textContent = '¡Cambios guardados!';
    });
    $('#profile-logout').addEventListener('click', () => {
        if (sucrePerfil.cerrar()) location.href = 'index.html';
        else estado.textContent = 'No se pudo cerrar la sesión.';
    });

    function mostrarFavoritos() {
        const lista = $('#profile-favorites');
        const datos = sucrePerfil.favoritos();
        lista.replaceChildren();
        $('#profile-favorite-count').textContent = datos.length;
        $('#profile-favorites-empty').hidden = datos.length > 0;
        datos.forEach(p => {
            const fila = document.createElement('div');
            fila.className = 'profile-favorite-row';
            const enlace = document.createElement('a');
            enlace.href = p.ruta + '#producto-' + p.id;
            const categoria = document.createElement('small');
            categoria.className = 'cart-category';
            categoria.textContent = categorias[p.ruta];
            const nombre = document.createElement('strong');
            nombre.textContent = p.nombre;
            enlace.append(categoria, nombre);
            const quitar = document.createElement('button');
            quitar.className = 'profile-remove';
            quitar.type = 'button';
            quitar.textContent = '×';
            quitar.setAttribute('aria-label', 'Quitar ' + p.nombre + ' de favoritos');
            quitar.addEventListener('click', () => {
                if (sucrePerfil.alternarFavorito(p) === null) {
                    aviso.textContent = 'No se pudo eliminar el favorito.';
                    return;
                }
                mostrarFavoritos();
                const siguiente = lista.querySelector('button') || $('#favoritos .profile-link');
                siguiente?.focus();
                aviso.textContent = p.nombre + ' eliminado de favoritos.';
            });
            fila.append(enlace, quitar);
            lista.append(fila);
        });
    }

    function mostrarPedidos() {
        const lista = $('#profile-orders');
        const datos = sucrePerfil.pedidos();
        lista.replaceChildren();
        $('#profile-order-count').textContent = datos.length;
        $('#profile-orders-empty').hidden = datos.length > 0;
        $('#profile-clear-orders').hidden = datos.length === 0;
        datos.forEach(p => {
            const pedido = document.createElement('details');
            pedido.className = 'profile-order';
            const cabecera = document.createElement('summary');
            const info = document.createElement('span');
            const titulo = document.createElement('strong');
            titulo.textContent = 'Pedido de prueba';
            const fecha = document.createElement('small');
            const fechaValida = new Date(p.fecha);
            fecha.textContent = Number.isNaN(fechaValida.getTime()) ? 'Fecha no disponible' : fechas.format(fechaValida);
            info.append(titulo, fecha);
            const total = document.createElement('strong');
            total.className = 'profile-order-total';
            total.textContent = formato.format(p.total);
            cabecera.append(info, total);
            const contenido = document.createElement('ul');
            contenido.className = 'profile-order-items';
            p.productos.forEach(item => {
                if (!item || typeof item.nombre !== 'string' || !Number.isSafeInteger(item.cantidad) || item.cantidad < 1 ||
                    !Number.isSafeInteger(item.precio) || item.precio < 0) return;
                const fila = document.createElement('li');
                const nombre = document.createElement('span');
                const pack = Number.isInteger(item.unidadesBandeja) && item.unidadesBandeja > 1 ? item.unidadesBandeja : 1;
                nombre.textContent = item.nombre + ' · ' + (pack > 1
                    ? item.cantidad + (item.cantidad === 1 ? ' bandeja' : ' bandejas') + ' (' + item.cantidad * pack + ' unidades)'
                    : item.cantidad + (item.cantidad === 1 ? ' unidad' : ' unidades'));
                const precio = document.createElement('strong');
                precio.textContent = formato.format(item.cantidad * item.precio);
                fila.append(nombre, precio);
                contenido.append(fila);
            });
            pedido.append(cabecera, contenido);
            lista.append(pedido);
        });
    }
    $('#profile-clear-orders').addEventListener('click', () => {
        $('#profile-clear-confirm').hidden = false;
        $('#profile-clear-yes').focus();
    });
    $('#profile-clear-no').addEventListener('click', () => {
        $('#profile-clear-confirm').hidden = true;
        $('#profile-clear-orders').focus();
    });
    $('#profile-clear-yes').addEventListener('click', () => {
        if (!sucrePerfil.vaciarPedidos()) {
            $('#profile-history-status').textContent = 'No se pudo vaciar el historial.';
            return;
        }
        $('#profile-clear-confirm').hidden = true;
        mostrarPedidos();
        $('#profile-history-status').textContent = 'Historial eliminado.';
        $('#pedidos').setAttribute('tabindex', '-1');
        $('#pedidos').focus();
    });
    window.addEventListener('storage', mostrarSesion);
    mostrarSesion();
})();


/* ==================================================
   FILTROS Y ORDEN DE LAS COLECCIONES
   ================================================== */
(() => {
    const coleccion = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
    if (!['pasteles', 'cupcakes', 'eclairs', 'boulangerie', 'sorpresas'].includes(coleccion)) return;
    const lista = document.querySelector('.product-grid');
    if (!lista) return;

    // Se guardan las tarjetas originales: no se reconstruyen ni se pierden sus eventos.
    const tarjetas = [...lista.querySelectorAll('.product')].map((tarjeta, indice) => {
        const clave = tarjeta.dataset.searchKey || sucreCatalogo.claveTarjeta(tarjeta, coleccion, indice);
        const stock = sucreCatalogo.estado(clave);
        const nombre = tarjeta.querySelector('h3')?.textContent.trim() || '';
        const precio = sucreCatalogo.precio(tarjeta.querySelector('.price')?.textContent);
        tarjeta.dataset.disponibilidad = stock;

        const info = tarjeta.querySelector('.product-info');
        if (info && !info.querySelector('.stock-label')) {
            const etiqueta = document.createElement('span');
            etiqueta.className = 'stock-label stock-' + stock;
            etiqueta.textContent = sucreCatalogo.etiquetas[stock];
            // Disponibilidad siempre fuera del grupo de precios y antes del título.
            const titulo = info.querySelector('h3');
            if (titulo && titulo.parentElement === info) info.insertBefore(etiqueta, titulo);
            else info.prepend(etiqueta);
        }
        return { tarjeta, indice, clave, stock, nombre, precio };
    });
    if (!tarjetas.length) return;

    const barra = document.createElement('section');
    barra.className = 'catalog-filters';
    barra.setAttribute('aria-label', 'Filtros de la colección');
    barra.innerHTML = `
        <p class="catalog-count" role="status" aria-live="polite"></p>
        <div class="catalog-filter-controls">
            <div class="catalog-filter-control">
                <label for="catalog-stock">Disponibilidad</label>
                <select id="catalog-stock">
                    <option value="todos">Todos</option>
                    <option value="disponible">Disponibles</option>
                    <option value="agotado">Agotados</option>
                    <option value="temporal">Temporalmente no disponibles</option>
                </select>
            </div>
            <div class="catalog-filter-control">
                <label for="catalog-sort">Ordenar por</label>
                <select id="catalog-sort">
                    <option value="original">Orden original</option>
                    <option value="precio-asc">Precio: menor a mayor</option>
                    <option value="precio-desc">Precio: mayor a menor</option>
                    <option value="nombre">Nombre: A–Z</option>
                </select>
            </div>
            <button class="catalog-reset" type="button">Restablecer</button>
        </div>`;
    lista.before(barra);
    const filtro = barra.querySelector('#catalog-stock');
    const orden = barra.querySelector('#catalog-sort');
    const contador = barra.querySelector('.catalog-count');
    const reset = barra.querySelector('.catalog-reset');

    const vacio = document.createElement('section');
    vacio.className = 'catalog-no-results';
    vacio.hidden = true;
    vacio.innerHTML = '<h2>No hay productos con este filtro.</h2><p>Prueba con otra disponibilidad o vuelve a mostrar toda la colección.</p><button type="button" class="login-button">Mostrar todos</button>';
    lista.after(vacio);
    vacio.querySelector('button').addEventListener('click', () => {
        restablecer();
        filtro.focus();
    });

    function aplicar() {
        const ordenadas = [...tarjetas].sort((a, b) => sucreCatalogo.comparar(a, b, orden.value));
        let mostradas = 0;
        for (const producto of ordenadas) {
            const visible = filtro.value === 'todos' || producto.stock === filtro.value;
            producto.tarjeta.hidden = !visible;
            if (visible) mostradas++;
            // Mover el nodo original conserva el carrito, favoritos y selector de bandejas.
            lista.append(producto.tarjeta);
        }
        contador.textContent = mostradas + ' de ' + tarjetas.length + ' productos';
        lista.hidden = mostradas === 0;
        vacio.hidden = mostradas > 0;
        reset.disabled = filtro.value === 'todos' && orden.value === 'original';
    }
    function restablecer() {
        filtro.value = 'todos';
        orden.value = 'original';
        aplicar();
    }
    filtro.addEventListener('change', aplicar);
    orden.addEventListener('change', aplicar);
    reset.addEventListener('click', restablecer);

    // Si el buscador enlaza a una tarjeta oculta, se muestra antes de desplazarse.
    document.addEventListener('sucre-mostrar-producto', e => {
        const destino = tarjetas.find(p => p.clave === e.detail);
        if (destino?.tarjeta.hidden) {
            filtro.value = 'todos';
            aplicar();
        }
    });
    aplicar();
})();


/* ==================================================
   ACCESIBILIDAD Y CARGA DE IMÁGENES
   ================================================== */
(() => {
    const principal = document.querySelector('main');
    const cabecera = document.querySelector('.header');

    // Enlace de salto: visible solo cuando recibe el foco del teclado.
    if (principal && !document.querySelector('.skip-link')) {
        if (!principal.id) principal.id = 'contenido-principal';
        if (!principal.hasAttribute('tabindex')) principal.tabIndex = -1;
        const saltar = document.createElement('a');
        saltar.className = 'skip-link';
        saltar.href = '#' + principal.id;
        saltar.textContent = 'Saltar al contenido';
        saltar.addEventListener('click', e => {
            e.preventDefault();
            principal.focus({ preventScroll: true });
            principal.scrollIntoView({ block: 'start' });
        });
        document.body.prepend(saltar);
    }

    // Medir el encabezado real: los enlaces internos deben quedar visibles.
    // La carta digital conserva su propia barra y sus propios estilos.
    if (cabecera) {
        document.documentElement.classList.add('sucre-sticky-offset');
        const actualizarAltura = () => {
            const altura = Math.ceil(cabecera.getBoundingClientRect().height);
            document.documentElement.style.setProperty('--sucre-header-height', altura + 'px');
        };
        actualizarAltura();
        if ('ResizeObserver' in window) {
            const observer = new ResizeObserver(actualizarAltura);
            observer.observe(cabecera);
        }
        window.addEventListener('resize', actualizarAltura, { passive: true });
        document.addEventListener('sucre-mostrar-producto', actualizarAltura);
    }

    // Las fotos principales, el logo y la primera fila siguen cargando normalmente.
    // No se cambian sus URLs, tamaños, proporciones, recortes ni títulos alternativos.
    const imagenes = [...document.querySelectorAll('.product-grid .product-visual img')];
    imagenes.forEach((img, i) => {
        if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
        if (i >= 3 && !img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    });
    document.querySelectorAll('footer img').forEach(img => {
        if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
        if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
    });

    // Aviso accesible cuando el foco se mueve a una sección animada.
    document.addEventListener('focusin', e => {
        if (!(e.target instanceof Element)) return;
        e.target.closest('.reveal')?.classList.add('visible');
    });
})();