/* ==================================================
   SUCRÉ CHERRY — ÍNDICE DE JAVASCRIPT

   Funciones y datos de demostración. No cambiar el orden de inicialización.
   Usa Ctrl + F y busca el título de una sección.
   El índice sigue el orden original del archivo.

   - MANTENIMIENTO TEMPORAL — simulación local
   - INDICADORES DE CARGA: solo durante operaciones reales.
   - PREFERENCIAS DEL VISITANTE
   - PERSONALIZADOR DE PASTELES
   - DISPONIBILIDAD DEL CATÁLOGO (configuración de prueba)
   - TARJETAS DE REGALO DE DEMOSTRACIÓN
   - CLUB SUCRÉ — fidelidad de demostración, un perfil local
   - CUPONES DE DEMOSTRACIÓN
   - COMPROBANTES DE PEDIDOS SIMULADOS
   - DATOS DEL PERFIL DE DEMOSTRACIÓN
   - VOLVER A PEDIR
   - CARRITO DE COMPRAS: comportamiento y almacenamiento
   - CUENTAS DE DEMOSTRACIÓN: no es autenticación real
   - BUSCADOR GLOBAL: nombres, sabores y colecciones
   - FAVORITOS Y PÁGINA MI PERFIL
   - FILTROS Y ORDEN DE LAS COLECCIONES
   - ACCESIBILIDAD Y CARGA DE IMÁGENES
   - VISTOS RECIENTEMENTE
   - FICHA DE PRODUCTO: vista detallada de las colecciones
   - ACCESO A PREGUNTAS FRECUENTES
   - COLECCIÓN DE TEMPORADA: acceso desde Inicio
   - PANEL DE ADMINISTRACIÓN ACADÉMICO
   - INTERFAZ DEL PERSONALIZADOR
   - SECCIÓN DE VISTOS RECIENTEMENTE
   - COMPROBANTE: PÁGINA PARA CONSULTA E IMPRESIÓN
   - VENTANA DE PREFERENCIAS
   - RESERVAS DE MESAS — simulación local
   - COLECCIONES ESPECIALES
   - INTERFAZ DE TARJETAS DE REGALO
   - CLUB SUCRÉ — interfaz
   - COMPARADOR — selección local de hasta tres productos.
   - CALENDARIO DE EVENTOS
   - CENTRO DE NOTIFICACIONES
   - FAVORITOS COMPARTIDOS
   - ESTADÍSTICAS DE ADMINISTRACIÓN
   - IDIOMAS — español, francés e inglés
   - RETIRAR LA ANTIGUA PWA
   - GALERÍA DE CREACIONES
   - RECOMENDADOR — coincidencias por sabor y colección
   - BUSCADOR DE NUESTRA CARTA
   - BANDEJAS PERSONALIZADAS — 6 o 12 piezas individuales
   - COMPLEMENTOS — acceso desde el resumen del pedido
   - LISTAS DE DESEOS — colecciones privadas de demostración.
   - GUÍA DE CONSERVACIÓN
   - MARIDAJES
   - MENÚ DE CUENTA — organización y navegación accesible
   - ACCESOS RÁPIDOS — paleta de navegación
   - REVISTA SUCRÉ — indicador de lectura por artículo
   - CATÁLOGO — elegir entre cuadrícula y lista
   ================================================== */

/* SUCRÉ CHERRY: funciones generales y carrito de compras */

/* ==================================================
   MANTENIMIENTO TEMPORAL — simulación local
   El panel de administración permanece disponible para reabrir la tienda.
   No es un bloqueo del servidor y no modifica datos del cliente.
   ================================================== */
const sucreMantenimiento = (() => {
    const base = new URL('.', document.currentScript?.src || location.href);
    const clave = 'sucreCherryMantenimiento:' + base.pathname;
    const paginaAviso = 'mantenimiento.html';

    // Limitar la simulación a las páginas conocidas de este proyecto.
    // Nunca redirigir el panel, la página de mantenimiento ni la página 404.
    const tienda = new Set([
        '', 'index.html', 'pasteles.html', 'cupcakes.html', 'eclairs.html',
        'boulangerie.html', 'sorpresas.html', 'contacto.html', 'temporada.html',
        'colecciones.html', 'ediciones.html', 'carta.html', 'personalizar.html',
        'bandejas.html', 'complementos.html', 'comparador.html', 'recomendador.html',
        'galeria.html', 'pedido.html', 'perfil.html', 'favoritos.html',
        'listas.html', 'revista.html', 'recetario.html', 'filosofia.html',
        'preguntas.html', 'reservas.html', 'calendario.html', 'regalos.html',
        'club.html', 'iniciar-sesion.html', 'registrarse.html', 'recuperacion.html',
        'comprobante.html'
    ]);

    function activo() {
        try { return localStorage.getItem(clave) === '1'; }
        catch { return false; }
    }

    function cambiar(valor) {
        try {
            if (valor) localStorage.setItem(clave, '1');
            else localStorage.removeItem(clave);
            return activo() === Boolean(valor);
        } catch { return false; }
    }

    function debeRedirigir(url = location.href) {
        const destino = new URL(url, base);
        if (destino.origin !== base.origin || !destino.pathname.startsWith(base.pathname)) return false;
        const pagina = destino.pathname.slice(base.pathname.length);
        return activo() && tienda.has(pagina);
    }

    function redirigir() {
        if (debeRedirigir()) location.replace(new URL(paginaAviso, base).href);
    }

    function panel() {
        const admin = document.querySelector('#admin-demo');
        const intro = admin?.querySelector('.admin-intro');
        if (!intro || admin.querySelector('#admin-maintenance')) return;

        // Se añade al panel existente sin reemplazar admin.html.
        const seccion = document.createElement('section');
        seccion.id = 'admin-maintenance';
        seccion.className = 'admin-section admin-maintenance';
        seccion.setAttribute('aria-labelledby', 'admin-maintenance-title');
        seccion.innerHTML = `
            <div class="admin-section-heading">
                <div>
                    <h2 id="admin-maintenance-title">Modo mantenimiento</h2>
                    <p>Simula el cierre temporal de la tienda en este navegador. No modifica el carrito ni el historial.</p>
                </div>
                <span class="maintenance-indicator" role="status"></span>
            </div>
            <div class="admin-maintenance-actions">
                <button type="button" class="button maintenance-switch">Activar mantenimiento</button>
                <a class="login-button" href="mantenimiento.html">Vista previa ↗</a>
            </div>
            <p class="maintenance-feedback" role="status"></p>
        `;
        intro.after(seccion);

        const boton = seccion.querySelector('.maintenance-switch');
        const indicador = seccion.querySelector('.maintenance-indicator');
        const respuesta = seccion.querySelector('.maintenance-feedback');

        function pintar() {
            const cerrado = activo();
            indicador.dataset.activo = String(cerrado);
            indicador.textContent = cerrado ? 'Tienda en mantenimiento' : 'Tienda abierta';
            boton.textContent = cerrado ? 'Desactivar mantenimiento' : 'Activar mantenimiento';
        }

        boton.addEventListener('click', () => {
            const nuevo = !activo();
            const ok = cambiar(nuevo);
            pintar();
            respuesta.textContent = !ok ? 'No se pudo guardar el cambio en este navegador.'
                : nuevo ? 'Mantenimiento activado. Las páginas de la tienda mostrarán el aviso al abrirse o recargarse.'
                : 'Mantenimiento desactivado. La tienda está abierta de nuevo.';
        });
        window.addEventListener('storage', e => {
            if (e.key === clave || e.key === null) { pintar(); respuesta.textContent = ''; }
        });
        window.addEventListener('pageshow', pintar);
        pintar();
    }

    function aviso() {
        const modo = document.querySelector('#maintenance-mode');
        const revisar = document.querySelector('#maintenance-check');
        const volver = document.querySelector('#maintenance-back');
        const estado = document.querySelector('#maintenance-status');
        if (!modo || !revisar || !volver || !estado) return;

        function pintar() {
            const cerrado = activo();
            modo.textContent = cerrado ? 'Mantenimiento temporal' : 'Vista previa de mantenimiento';
            revisar.hidden = !cerrado;
            volver.hidden = cerrado;
            if (!cerrado && document.activeElement === revisar) volver.focus();
            estado.textContent = '';
        }

        revisar.addEventListener('click', () => {
            if (!activo()) {
                pintar();
                volver.focus();
                estado.textContent = 'La tienda está abierta de nuevo.';
            } else {
                estado.textContent = 'La tienda sigue en mantenimiento. Inténtalo más tarde.';
            }
        });
        window.addEventListener('storage', e => {
            if (e.key === clave || e.key === null) pintar();
        });
        window.addEventListener('pageshow', pintar);
        pintar();
    }

    // En páginas que ya estaban abiertas no se interrumpen formularios:
    // el cierre se aplica al navegar, recargar o volver con el historial.
    redirigir();
    window.addEventListener('pageshow', e => { if (e.persisted) redirigir(); });
    panel();
    if (document.body.classList.contains('maintenance-page')) aviso();

    return { clave, activo, cambiar, debeRedirigir };
})();



/* INDICADORES DE CARGA: solo durante operaciones reales. */
const sucreCarga = (() => {
    function marcar(mensaje, activo, contenido) {
        if (mensaje) {
            mensaje.classList.toggle('sucre-loading', Boolean(activo));
        }
        if (contenido) contenido.setAttribute('aria-busy', String(Boolean(activo)));
    }
    // El límite abarca también la lectura de la respuesta, no solo sus cabeceras.
    async function texto(ruta, limite=7000) {
        const controlador=new AbortController();
        const reloj=setTimeout(()=>controlador.abort(),limite);
        try {
            const respuesta=await fetch(ruta,{signal:controlador.signal});
            if(!respuesta.ok) throw new Error('Catálogo no disponible');
            return await respuesta.text();
        } finally { clearTimeout(reloj); }
    }
    return {marcar,texto};
})();


/* ==================================================
   PREFERENCIAS DEL VISITANTE
   Se guardan opciones locales de sonido, movimiento y tema; no requieren una cuenta.
   ================================================== */
const sucrePreferencias = (() => {
    const clave = 'sucreCherryPreferencias';
    const sistema = window.matchMedia('(prefers-reduced-motion: reduce)');
    const valoresIniciales = () => ({ sonido: true, animaciones: true, tema: 'dark', decoracion: 'auto', cursor: 'system', texto: 'normal', contraste: false, enlaces: false });
    const cursores = ['system', 'cherry', 'elegant', 'pusheen'];
    const normalizarCursor = valor => valor === true ? 'cherry' : cursores.includes(valor) ? valor : 'system';
    let opciones = valoresIniciales();

    function leer() {
        try {
            const datos = JSON.parse(localStorage.getItem(clave));
            opciones = {
                sonido: typeof datos?.sonido === 'boolean' ? datos.sonido : true,
                animaciones: typeof datos?.animaciones === 'boolean' ? datos.animaciones : true,
                tema: datos?.tema === 'light' ? 'light' : 'dark',
                decoracion: ['auto', 'classic', 'christmas'].includes(datos?.decoracion) ? datos.decoracion : 'auto',
                cursor: normalizarCursor(datos?.cursor),
                texto: ['normal','grande','extra'].includes(datos?.texto) ? datos.texto : 'normal',
                contraste: datos?.contraste === true,
                enlaces: datos?.enlaces === true
            };
        } catch { opciones = valoresIniciales(); }
    }
    function animaciones() { return opciones.animaciones && !sistema.matches; }
    // La opción automática usa el mes local del visitante.
    function decoracionActiva() {
        return opciones.decoracion === 'auto'
            ? (new Date().getMonth() === 11 ? 'christmas' : 'classic')
            : opciones.decoracion;
    }
    function aplicar() {
        document.documentElement.dataset.sucreMotion = animaciones() ? 'on' : 'off';
        document.documentElement.dataset.sucreTheme = opciones.tema;
        document.documentElement.dataset.sucreDecoration = decoracionActiva();
        document.documentElement.dataset.sucreCursor = opciones.cursor;
        document.documentElement.dataset.sucreText = opciones.texto;
        document.documentElement.dataset.sucreContrast = opciones.contraste ? 'on' : 'off';
        document.documentElement.dataset.sucreLinks = opciones.enlaces ? 'on' : 'off';
        // El contenido no debe quedar oculto al desactivar la animación de entrada.
        if (!animaciones()) document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
        document.dispatchEvent(new CustomEvent('sucre-preferencias-actualizadas'));
    }
    function guardar() {
        let persistido = true;
        try { localStorage.setItem(clave, JSON.stringify(opciones)); }
        catch { persistido = false; }
        aplicar();
        return persistido;
    }
    function cambiar(nombre, valor) {
        if (nombre === 'tema') {
            if (!['light', 'dark'].includes(valor)) return false;
            opciones.tema = valor;
            return guardar();
        }
        if (nombre === 'decoracion') {
            if (!['auto', 'classic', 'christmas'].includes(valor)) return false;
            opciones.decoracion = valor;
            return guardar();
        }
        if (nombre === 'texto') {
            if (!['normal','grande','extra'].includes(valor)) return false;
            opciones.texto = valor;
            return guardar();
        }
        if (nombre === 'cursor') {
            if (!cursores.includes(valor)) return false;
            opciones.cursor = valor;
            return guardar();
        }
        if (!['sonido', 'animaciones', 'contraste', 'enlaces'].includes(nombre)) return false;
        opciones[nombre] = Boolean(valor);
        return guardar();
    }
    function restablecer() {
        opciones = valoresIniciales();
        return guardar();
    }
    leer();
    aplicar();
    sistema.addEventListener('change', aplicar);
    // Actualizar al volver a una pestaña si cambió el mes.
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && document.documentElement.dataset.sucreDecoration !== decoracionActiva()) aplicar();
    });
    window.addEventListener('storage', e => {
        if (e.key === clave || e.key === null) { leer(); aplicar(); }
    });
    return {
        sonido: () => opciones.sonido,
        tema: () => opciones.tema,
        decoracion: () => opciones.decoracion,
        cursor: () => opciones.cursor,
        texto: () => opciones.texto,
        contraste: () => opciones.contraste,
        enlaces: () => opciones.enlaces,
        animaciones,
        movimientoSistema: () => sistema.matches,
        cambiar, restablecer
    };
})();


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
        [...colecciones, ['temporada.html', 'De temporada'], ['ediciones.html', 'Ediciones especiales'], ['carta.html', 'Nuestra carta'], ['personalizar.html', 'Personaliza tu pastel'], ['complementos.html', 'Complementos']].forEach(([ruta, texto]) => {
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
// La carta digital tiene secciones independientes: usar el mismo observador.
document.querySelectorAll('.carta-page .carta-seccion').forEach(seccion => {
    seccion.classList.add('reveal');
});
const elements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && sucrePreferencias.animaciones()) {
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
    if(location.pathname.split('/').pop()==='contacto.html'&&form.querySelector('#mensaje'))return;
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
    'sorpresas-3': 'Surprise Familiale',
    'temporada-1': 'Bûche de Noël',
    'temporada-2': 'Tartaleta de manzana y canela',
    'temporada-3': 'Sablé de vainilla',
    'ediciones-1': 'Corazón de chocolate',
    'ediciones-2': 'Tartaleta de cereza',
    'ediciones-3': 'Éclair de frambuesa y rosa',
    'ediciones-4': 'Tarta de fresa y pistacho',
    'ediciones-5': 'Cupcake de lavanda y limón',
    'ediciones-6': 'Milhojas de durazno',
    'ediciones-7': 'Pastel de chocolate y avellanas',
    'ediciones-8': 'Cupcake de caramelo y vainilla',
    'ediciones-9': 'Tartaleta de praliné',
    'complementos-1': 'Tarjeta de dedicatoria',
    'complementos-2': 'Velas de cumpleaños',
    'complementos-3': 'Envoltorio de regalo'
};
/* ==================================================
   PERSONALIZADOR DE PASTELES
   Precios ilustrativos en CLP. El diseño se consulta, no se cobra.
   ================================================== */
const sucrePastel = (() => {
    // id, nombre en ES/FR/EN, precio base o suplemento.
    const grupos = [
        { id: 'tamano', nombre: ['Tamaño', 'Taille', 'Size'], opciones: [
            ['pequeno', '6–8 porciones', '6–8 parts', '6–8 servings', 14990],
            ['mediano', '10–12 porciones', '10–12 parts', '10–12 servings', 22990],
            ['grande', '15–18 porciones', '15–18 parts', '15–18 servings', 32990]
        ] },
        { id: 'bizcocho', nombre: ['Bizcocho', 'Génoise', 'Sponge'], opciones: [
            ['vainilla', 'Bizcocho de vainilla', 'Génoise à la vanille', 'Vanilla sponge', 0],
            ['chocolate', 'Bizcocho de chocolate', 'Génoise au chocolat', 'Chocolate sponge', 0],
            ['limon', 'Bizcocho de limón', 'Génoise au citron', 'Lemon sponge', 1000]
        ] },
        { id: 'relleno', nombre: ['Relleno', 'Garniture', 'Filling'], opciones: [
            ['crema', 'Crema de vainilla', 'Crème à la vanille', 'Vanilla cream', 0],
            ['choco', 'Crema de chocolate', 'Crème au chocolat', 'Chocolate cream', 1500],
            ['frambuesa', 'Crema de frambuesa', 'Crème à la framboise', 'Raspberry cream', 2000]
        ] },
        { id: 'decoracion', nombre: ['Decoración', 'Décoration', 'Decoration'], opciones: [
            ['clasica', 'Decoración clásica', 'Décoration classique', 'Classic decoration', 0],
            ['frutos', 'Frutos rojos', 'Fruits rouges', 'Red berries', 2500],
            ['flores', 'Flores de crema', 'Fleurs en crème', 'Cream flowers', 3500]
        ] }
    ];
    const formato = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
    function leer(parametros) {
        const seleccion = [];
        for (const grupo of grupos) {
            const valor = parametros.get(grupo.id);
            const opcion = grupo.opciones.find(o => o[0] === valor);
            if (!opcion) return null;
            seleccion.push({ grupo, opcion });
        }
        return seleccion;
    }
    function total(seleccion) {
        return seleccion.reduce((suma, dato) => suma + dato.opcion[4], 0);
    }
    function consulta(seleccion, idioma = 'es') {
        const i = idioma === 'fr' ? 1 : idioma === 'en' ? 2 : 0;
        const inicio = ['Me gustaría consultar por un pastel personalizado:', 'Je souhaiterais me renseigner sur un gâteau personnalisé :', 'I would like to enquire about a custom cake:'][i];
        const precio = ['Precio estimado de demostración', 'Prix estimatif de démonstration', 'Estimated demo price'][i];
        return [inicio, ...seleccion.map(({ grupo, opcion }) => grupo.nombre[i] + ': ' + opcion[i+1]), precio + ': ' + formato.format(total(seleccion))].join('\n');
    }
    return { grupos, leer, total, consulta, formato };
})();
const pastelConsulta = new URLSearchParams(location.search).get('personalizado') === '1'
    ? sucrePastel.leer(new URLSearchParams(location.search)) : null;

const selected = new URLSearchParams(location.search).get('producto');
// Solo aceptar identificadores del catálogo, nunca propiedades heredadas.
const productoSeleccionado = Object.hasOwn(products, selected) ? products[selected] : null;
const message = document.querySelector('#mensaje');
if (message && pastelConsulta) {
    message.value = sucrePastel.consulta(pastelConsulta);
} else if (message && productoSeleccionado) {
    message.value = 'Me gustaría consultar por ' + productoSeleccionado + '.';
}

/* ==================================================
   CONTACTO Y SUGERENCIAS — bandeja académica local
   No envía correos ni solicita información personal real.
   ================================================== */
const sucreContacto = (() => {
    const clave='sucreCherryContactoDemo',max=100;
    const motivos={producto:'Consultas sobre productos',personalizado:'Pedidos personalizados',sugerencia:'Sugerencias para la página',error:'Reportar un error',opinion:'Opiniones sobre la pastelería',pedido:'Problemas con un pedido'};
    const estados={pendiente:'Pendiente',revisada:'Revisada',planificada:'Planificada',implementada:'Resuelta / implementada'};
    const campos=['id','fecha','motivo','alias','mensaje','idea','facilidad','estado'];
    const cadena=(v,n)=>typeof v==='string'&&v.length<=n&&v===v.trim();
    function valido(v){
        return v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===campos.length&&campos.every(k=>Object.hasOwn(v,k))&&
            typeof v.id==='string'&&/^[a-z0-9-]{12,80}$/i.test(v.id)&&Number.isSafeInteger(v.fecha)&&v.fecha>=0&&v.fecha<=8.64e15&&
            typeof v.motivo==='string'&&Object.hasOwn(motivos,v.motivo)&&typeof v.estado==='string'&&Object.hasOwn(estados,v.estado)&&
            cadena(v.alias,32)&&cadena(v.mensaje,1500)&&v.mensaje.length>0&&cadena(v.idea,800)&&
            (v.facilidad===null||Number.isInteger(v.facilidad)&&v.facilidad>=1&&v.facilidad<=5)&&
            (v.motivo==='sugerencia'||v.idea===''&&v.facilidad===null);
    }
    function leerSeguro(){
        const raw=localStorage.getItem(clave);
        if(raw===null)return [];
        const datos=JSON.parse(raw);
        if(!Array.isArray(datos)||datos.length>max||!datos.every(valido)||new Set(datos.map(m=>m.id)).size!==datos.length)throw Error('invalid');
        return datos;
    }
    function leer(){try{return leerSeguro();}catch{return [];}}
    function guardar(datos){
        try{localStorage.setItem(clave,JSON.stringify(datos));}
        catch{return false;}
        document.dispatchEvent(new Event('sucre-contacto-cambio'));return true;
    }
    function crear({motivo,alias='',mensaje='',idea='',facilidad=null}={}){
        if(typeof alias!=='string'||typeof mensaje!=='string'||typeof idea!=='string')return 'invalid';
        let id;
        try{id=globalThis.crypto.randomUUID();}
        catch{id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);}
        const fila={id,fecha:Date.now(),motivo,alias:alias.trim(),mensaje:mensaje.trim(),idea:motivo==='sugerencia'?idea.trim():'',facilidad:motivo==='sugerencia'?facilidad:null,estado:'pendiente'};
        if(!valido(fila))return 'invalid';
        try{
            const datos=leerSeguro();
            if(datos.length>=max)return 'full';
            if(datos.some(m=>m.id===id))return 'error';
            return guardar([fila,...datos])?'ok':'error';
        }catch{return 'error';}
    }
    function cambiar(id,estado){
        if(typeof estado!=='string'||!Object.hasOwn(estados,estado))return false;
        try{const datos=leerSeguro(),fila=datos.find(m=>m.id===id);if(!fila)return false;fila.estado=estado;return guardar(datos);}
        catch{return false;}
    }
    function borrar(id){
        try{const datos=leerSeguro();if(!datos.some(m=>m.id===id))return false;return guardar(datos.filter(m=>m.id!==id));}
        catch{return false;}
    }
    function disponible(){try{leerSeguro();return true;}catch{return false;}}
    return {clave,max,motivos,estados,leer,crear,cambiar,borrar,disponible};
})();

(() => {
    if((location.pathname.split('/').pop()||'')!=='contacto.html')return;
    const form=message?.closest('form');
    if(!form)return;
    // Conservar el textarea original para las consultas y traducciones existentes.
    form.classList.add('contact-feedback-form');
    form.innerHTML=`
        <label for="contact-reason">Motivo de tu mensaje</label>
        <select id="contact-reason" name="motivo" required></select>
        <label class="contact-anonymous"><input id="contact-anonymous" type="checkbox" checked><span>Enviar de forma anónima</span></label>
        <div class="contact-alias" hidden><label for="contact-alias">Alias de demostración (opcional)</label><input type="text" id="contact-alias" maxlength="32" autocomplete="off" placeholder="Ej. Amante de los éclairs"></div>
        <label id="contact-message-label" for="mensaje">Tu mensaje *</label>
        <div class="contact-message-slot"></div>
        <div class="contact-suggestion-fields" hidden>
            <label for="contact-idea">¿Qué funcionalidad o producto añadirías? (opcional)</label>
            <textarea id="contact-idea" maxlength="800" rows="3"></textarea>
            <label for="contact-ease">¿Qué tan fácil fue navegar? (opcional)</label>
            <select id="contact-ease">
                <option value="">Sin respuesta</option>
                <option value="1">1 · Muy difícil</option>
                <option value="2">2 · Difícil</option>
                <option value="3">3 · Normal</option>
                <option value="4">4 · Fácil</option>
                <option value="5">5 · Muy fácil</option>
            </select>
        </div>
        <p class="contact-demo-note">Demostración: el mensaje se guarda solo en este navegador. Usa datos ficticios; no incluyas nombres reales, correos, direcciones ni detalles personales.</p>
        <button class="button" type="submit">Enviar mensaje ↗</button>
        <p class="status" role="status" aria-live="polite"></p>`;
    const $=s=>form.querySelector(s);
    form.querySelector('.contact-message-slot').replaceWith(message);
    message.required=true;message.maxLength=1500;message.rows=5;message.autocomplete='off';
    const motivo=$('#contact-reason'),anonimo=$('#contact-anonymous'),alias=$('#contact-alias'),idea=$('#contact-idea'),facilidad=$('#contact-ease'),estado=$('.status'),label=$('#contact-message-label');
    for(const [id,titulo] of Object.entries(sucreContacto.motivos))motivo.append(new Option(titulo,id));
    motivo.value=pastelConsulta?'personalizado':productoSeleccionado?'producto':'sugerencia';
    const solicitado=new URLSearchParams(location.search).get('motivo');
    if(solicitado&&Object.hasOwn(sucreContacto.motivos,solicitado)&&!pastelConsulta&&!productoSeleccionado)motivo.value=solicitado;
    const nota=form.closest('.form-card')?.querySelector('.form-note');
    if(nota)nota.textContent='* Campo obligatorio. No se enviarán correos ni se realizarán pedidos.';
    function actualizarMotivo(){
        const sugerencia=motivo.value==='sugerencia';
        $('.contact-suggestion-fields').hidden=!sugerencia;
        idea.disabled=facilidad.disabled=!sugerencia;
        label.textContent=sugerencia?'¿Qué mejorarías de nuestra página? *':'Tu mensaje *';
        message.placeholder=sugerencia?'Cuéntanos cómo mejorar Sucré Cherry…':'Escribe tu mensaje…';
    }
    function actualizarAnonimo(){ $('.contact-alias').hidden=anonimo.checked;alias.disabled=anonimo.checked; }
    motivo.addEventListener('change',actualizarMotivo);anonimo.addEventListener('change',actualizarAnonimo);
    actualizarMotivo();actualizarAnonimo();
    form.addEventListener('submit',e=>{
        e.preventDefault();
        if(!message.value.trim()){estado.textContent='Escribe un mensaje antes de enviarlo.';message.focus();return;}
        const r=sucreContacto.crear({motivo:motivo.value,alias:anonimo.checked?'':alias.value,mensaje:message.value,idea:idea.disabled?'':idea.value,facilidad:facilidad.disabled||!facilidad.value?null:Number(facilidad.value)});
        if(r==='ok'){
            message.value='';idea.value='';facilidad.value='';alias.value='';anonimo.checked=true;actualizarAnonimo();
            estado.textContent='¡Gracias! Tu mensaje de demostración quedó guardado en la bandeja local.';
        }else estado.textContent=r==='full'?'La bandeja está llena. Elimina mensajes de prueba desde Administración.':r==='invalid'?'Revisa los campos y sus límites.':'No se pudo guardar el mensaje en este navegador.';
    });
})();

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

// Cambios académicos del panel. Se conserva el precio base del HTML.
const sucreAdminCatalogo = (() => {
    const clave = 'sucreCherryAdminCatalogo';
    const estados = ['disponible', 'agotado', 'temporal'];
    function precioValido(valor) {
        return Number.isSafeInteger(valor) && valor >= 0 && valor <= 999999999;
    }
    // Cantidad por presentación de venta: pieza, caja o bandeja completa.
    const cantidadValida = n => Number.isSafeInteger(n) && n >= 0 && n <= 99999;
    // Fechas de calendario en la hora local del visitante; fin inclusivo.
    function fechaValida(v) {
        if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<'0001-01-01')return false;
        const d=new Date(v+'T00:00:00Z');
        return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;
    }
    function fechasValidas(desde='',hasta='') {
        return (desde===''||fechaValida(desde))&&(hasta===''||fechaValida(hasta))&&(!desde||!hasta||desde<=hasta);
    }
    function fechaLocal(d=new Date()) {
        return [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    }
    function estadoTemporada(fila,hoy=fechaLocal()) {
        const desde=fila?.desde||'',hasta=fila?.hasta||'';
        if(!fechasValidas(desde,hasta)||(!desde&&!hasta))return 'none';
        if(desde&&hoy<desde)return 'upcoming';
        if(hasta&&hoy>hasta)return 'ended';
        return 'active';
    }
    function enTemporada(id,hoy=fechaLocal(),datos=leer()) {
        const estado=estadoTemporada(datos[id],hoy);
        return estado==='none'||estado==='active';
    }
    // El registro viaja en la misma escritura que los cambios del catálogo.
    // Los datos antiguos siguen siendo compatibles: el lector solo toma productos.
    const campoHistorial = '__movimientosInventario';
    const maxHistorial = 200;
    const tipos = ['alta','reposicion','ajuste','sinlimite','restauracion','venta'];
    const valorCantidad = n => cantidadValida(n) ? n : null;
    function movimientos() {
        try {
            const datos = JSON.parse(localStorage.getItem(clave))?.[campoHistorial];
            if (!Array.isArray(datos)) return [];
            return datos.slice(0,maxHistorial).filter(m => m && Object.hasOwn(products,m.producto) &&
                tipos.includes(m.tipo) && Number.isFinite(m.fecha) && Math.abs(m.fecha)<=8.64e15 &&
                (m.antes===null||cantidadValida(m.antes)) && (m.despues===null||cantidadValida(m.despues)) &&
                m.antes!==m.despues && typeof m.referencia==='string' && /^[a-z0-9-]{0,64}$/i.test(m.referencia));
        } catch { return []; }
    }
    function cambiosInventario(previo,nuevo,origen,referencia='') {
        const fecha=Date.now();
        const filas=[];
        for (const producto of Object.keys(products)) {
            const antes=valorCantidad(previo[producto]?.cantidad);
            const despues=valorCantidad(nuevo[producto]?.cantidad);
            if (antes===despues) continue;
            const tipo=origen==='venta'?'venta':origen==='restauracion'?'restauracion':
                antes===null?'alta':despues===null?'sinlimite':despues>antes?'reposicion':'ajuste';
            filas.push({producto,tipo,fecha,antes,despues,
                referencia: typeof referencia==='string'&&/^[a-z0-9-]{0,64}$/i.test(referencia)?referencia:''});
        }
        return filas;
    }
    // Guardar auditoría y catálogo en la misma escritura; las ventas la conservan.
    const campoCambios='__cambiosAdministrativos';
    const maxCambios=300;
    const camposCambios=['precio','estado','desde','hasta'];
    function valorCambio(campo,v){
        if(campo==='precio')return v===null||precioValido(v);
        if(campo==='estado')return estados.includes(v);
        return v===null||fechaValida(v);
    }
    function cambioValido(m){
        return m!==null&&typeof m==='object'&&!Array.isArray(m)&&
            Object.keys(m).length===6&&['producto','campo','origen','fecha','antes','despues'].every(k=>Object.hasOwn(m,k))&&
            typeof m.producto==='string'&&Object.hasOwn(products,m.producto)&&camposCambios.includes(m.campo)&&
            ['manual','restauracion'].includes(m.origen)&&Number.isSafeInteger(m.fecha)&&Math.abs(m.fecha)<=8.64e15&&
            valorCambio(m.campo,m.antes)&&valorCambio(m.campo,m.despues)&&m.antes!==m.despues;
    }
    function cambios(){
        try{
            const filas=JSON.parse(localStorage.getItem(clave))?.[campoCambios];
            return Array.isArray(filas)?filas.slice(0,maxCambios).filter(cambioValido):[];
        }catch{return [];}
    }
    function compararCambios(previo,nuevo,origen,bases={}){
        const fecha=Date.now(),filas=[];
        for(const producto of Object.keys(products)){
            const a=previo[producto]||{},b=nuevo[producto]||{};
            const base=precioValido(bases[producto])?bases[producto]:null;
            const valores=(f,c)=>c==='precio'?(f.precio??base):c==='estado'?(f.estado??STOCK[producto]??'disponible'):(f[c]||null);
            for(const campo of camposCambios){
                const antes=valores(a,campo),despues=valores(b,campo);
                if(antes===despues)continue;
                const fila={producto,campo,origen,fecha,antes,despues};
                if(cambioValido(fila))filas.push(fila);
            }
        }
        return filas;
    }
    function serializar(datos,historial,auditoria=cambios()) {
        return JSON.stringify({...datos,[campoHistorial]:historial.slice(0,maxHistorial),[campoCambios]:auditoria.slice(0,maxCambios)});
    }
    function notificarMovimientos() {
        document.dispatchEvent(new Event('sucre-inventario-movimientos'));
    }
    function leer() {
        const limpio = {};
        try {
            const datos = JSON.parse(localStorage.getItem(clave));
            for (const id of Object.keys(products)) {
                const actual = datos?.[id];
                if (!actual || typeof actual !== 'object') continue;
                const fila = {};
                if (precioValido(actual.precio)) fila.precio = actual.precio;
                if (estados.includes(actual.estado)) fila.estado = actual.estado;
                if (cantidadValida(actual.cantidad)) fila.cantidad = actual.cantidad;
                if(fechasValidas(actual.desde??'',actual.hasta??'')){
                    if(actual.desde)fila.desde=actual.desde;
                    if(actual.hasta)fila.hasta=actual.hasta;
                }
                if (Object.keys(fila).length) limpio[id] = fila;
            }
        } catch {}
        return limpio;
    }
    function guardar(id, precio, estado, cantidad = null, desde='', hasta='', precioBase=null) {
        if (!Object.hasOwn(products, id) || !precioValido(precio) || !estados.includes(estado) || (cantidad !== null && !cantidadValida(cantidad)) || !fechasValidas(desde,hasta)) return false;
        const previo = leer();
        const datos = { ...previo, [id]: { precio, estado } };
        if (cantidad !== null) datos[id].cantidad = cantidad;
        if(desde)datos[id].desde=desde;
        if(hasta)datos[id].hasta=hasta;
        const nuevas = cambiosInventario(previo,datos,'manual');
        const auditoria=compararCambios(previo,datos,'manual',{[id]:precioBase});
        try {
            localStorage.setItem(clave,serializar(datos,[...nuevas,...movimientos()],[...auditoria,...cambios()]));
        } catch { return false; }
        if(nuevas.length)notificarMovimientos();
        if(auditoria.length)document.dispatchEvent(new Event('sucre-admin-cambios'));
        return true;
    }
    function restaurar(bases={}) {
        const previo=leer();
        const nuevas=cambiosInventario(previo,{},'restauracion');
        const auditoria=compararCambios(previo,{},'restauracion',bases);
        try { localStorage.setItem(clave,serializar({},[...nuevas,...movimientos()],[...auditoria,...cambios()])); }
        catch { return false; }
        if(nuevas.length)notificarMovimientos();
        if(auditoria.length)document.dispatchEvent(new Event('sucre-admin-cambios'));
        return true;
    }
    function existencia(id) { return leer()[id]?.cantidad ?? Infinity; }
    // Un único registro para todos los productos: agrupa líneas duplicadas.
    function planInventario(carrito, datos = leer()) {
        const ventas = new Map();
        for (const p of carrito) {
            const id = sucreCatalogo.claveCarrito(p);
            if (!Object.hasOwn(products, id)) continue;
            if (!Number.isSafeInteger(p.cantidad) || p.cantidad < 1) return null;
            const total = (ventas.get(id) || 0) + p.cantidad;
            if (!Number.isSafeInteger(total)) return null;
            ventas.set(id, total);
        }
        const siguiente = {};
        for (const [id, fila] of Object.entries(datos)) siguiente[id] = { ...fila };
        for (const [id, n] of ventas) {
            const fila = siguiente[id];
            const estado = fila?.estado ?? STOCK[id] ?? 'disponible';
            if (estado !== 'disponible' || !enTemporada(id,fechaLocal(),datos)) return null;
            if (!cantidadValida(fila?.cantidad)) continue;
            if (n > fila.cantidad) return null;
            fila.cantidad -= n;
        }
        return siguiente;
    }
    // Reservar justo al confirmar, no al añadir al carrito. Si falla el resto
    // de la simulación, se revierte el descuento del inventario.
    function reservar(carrito, referencia='') {
        const previo = leer();
        const nuevo = planInventario(carrito, previo);
        if (!nuevo) return null;
        const nuevas=cambiosInventario(previo,nuevo,'venta',referencia);
        if (!nuevas.length) return () => true;
        try {
            const anterior=localStorage.getItem(clave);
            const posterior=serializar(nuevo,[...nuevas,...movimientos()]);
            localStorage.setItem(clave, posterior);
            return () => {
                try {
                    if (localStorage.getItem(clave) !== posterior) return false;
                    // Revertir stock y movimientos juntos si falla un cupón.
                    if(anterior===null)localStorage.removeItem(clave);
                    else localStorage.setItem(clave,anterior);
                    return true;
                } catch { return false; }
            };
        } catch { return null; }
    }
    return { clave, leer, guardar, restaurar, precioValido, cantidadValida, existencia, planInventario, reservar, movimientos, tipos, maxHistorial, fechaValida, fechasValidas, fechaLocal, estadoTemporada, enTemporada, cambios, maxCambios, cambioValido };
})();

const sucreCatalogo = (() => {
    const etiquetas = {
        disponible: 'Disponible',
        agotado: 'Agotado',
        temporal: 'No disponible temporalmente'
    };
    function estado(clave) {
        const datos=sucreAdminCatalogo.leer();
        const fila = datos[clave];
        if(!sucreAdminCatalogo.enTemporada(clave,sucreAdminCatalogo.fechaLocal(),datos))return 'temporal';
        const valor = fila?.estado ?? STOCK[clave];
        if (valor === 'temporal' || valor === 'agotado') return valor;
        if (fila?.cantidad === 0) return 'agotado';
        return 'disponible';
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

// Aplicar los precios antes de construir botones, filtros y fichas.
const sucreFormatoCLP = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
(() => {
    const coleccion = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
    const cambios = sucreAdminCatalogo.leer();
    document.querySelectorAll('.product-grid .product').forEach((tarjeta, i) => {
        const id = sucreCatalogo.claveTarjeta(tarjeta, coleccion, i);
        const nodo = tarjeta.querySelector('.price');
        const original = sucreCatalogo.precio(nodo?.textContent);
        if (original === null) return;
        tarjeta.dataset.precioBase = String(original);
        if (!sucreAdminCatalogo.precioValido(cambios[id]?.precio)) {
            const anterior = tarjeta.querySelector('.surprise-prices del');
            const antes = sucreCatalogo.precio(anterior?.textContent);
            // Las ofertas originales conservan su diseño.
            if (antes !== null && original >= antes) {
                anterior.hidden = true;
                const badge = tarjeta.querySelector('.surprise-badge');
                if (badge) badge.hidden = true;
            }
            return;
        }
        const nuevo = cambios[id].precio;
        nodo.textContent = sucreFormatoCLP.format(nuevo);
        const pack = Number(tarjeta.dataset.unidadesBandeja || 1);
        if (pack > 1) {
            const nota = tarjeta.querySelector('.product-info .editor-note');
            if (nota) nota.textContent = 'Por bandeja de ' + pack + ' · ' + (nuevo % pack ? '≈ ' : '') + sucreFormatoCLP.format(Math.round(nuevo / pack)) + ' c/u';
        }
        const anterior = tarjeta.querySelector('.surprise-prices del');
        const antes = sucreCatalogo.precio(anterior?.textContent);
        if (antes !== null) {
            const badge = tarjeta.querySelector('.surprise-badge');
            const descuento = antes > 0 && nuevo < antes;
            anterior.hidden = !descuento;
            if (badge) {
                badge.hidden = !descuento;
                if (descuento) badge.textContent = Math.round((antes - nuevo) / antes * 100) + '% aprox. DTO.';
            }
        }
    });
})();


/* ==================================================
   TARJETAS DE REGALO DE DEMOSTRACIÓN
   Saldo ficticio local: no hay venta, pago ni transferencia de dinero.
   ================================================== */
const sucreRegalos = (() => {
    const clave = 'sucreCherryRegalos';
    const importes = [5000,10000,15000,25000,50000];
    const disenos = ['classic','cherry','vanilla'];
    const mensajes = {detail:'Un dulce detalle',birthday:'Feliz cumpleaños',thanks:'Gracias por todo'};
    const normalizar = valor => String(valor ?? '').trim().toUpperCase();
    const esCodigo = codigo => /^SCG[A-F0-9]{12}$/.test(normalizar(codigo));
    function leer() {
        try {
            const datos = JSON.parse(localStorage.getItem(clave));
            const vistos = new Set();
            return Array.isArray(datos) ? datos.filter(r => {
                if (!r || !esCodigo(r.codigo) || vistos.has(r.codigo) || !importes.includes(r.importe) ||
                    !Number.isSafeInteger(r.saldo) || r.saldo < 0 || r.saldo > r.importe ||
                    !disenos.includes(r.diseno) || !Object.hasOwn(mensajes,r.mensaje)) return false;
                vistos.add(r.codigo);
                return true;
            }) : [];
        } catch { return []; }
    }
    function guardar(datos) {
        try { localStorage.setItem(clave,JSON.stringify(datos)); return true; } catch { return false; }
    }
    function buscar(codigo) { return leer().find(r => r.codigo === normalizar(codigo)); }
    function nuevoCodigo() {
        const bytes = new Uint8Array(6);
        if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(bytes);
        else for(let i=0;i<bytes.length;i++) bytes[i]=Math.floor(Math.random()*256);
        return 'SCG'+Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
    }
    function crear(importe,diseno,mensaje) {
        if (!importes.includes(importe) || !disenos.includes(diseno) || !Object.hasOwn(mensajes,mensaje)) return {error:'datos'};
        const datos=leer();
        if (datos.length>=50) return {error:'limite'};
        let codigo;
        do { codigo=nuevoCodigo(); } while(datos.some(r=>r.codigo===codigo));
        const tarjeta={codigo,importe,saldo:importe,diseno,mensaje};
        return guardar([tarjeta,...datos]) ? {tarjeta} : {error:'guardar'};
    }
    // Se vuelve a comprobar el saldo antes de descontarlo. No se consume al aplicar el código.
    function utilizar(codigo,importe,saldoEsperado) {
        const datos=leer();
        const tarjeta=datos.find(r=>r.codigo===normalizar(codigo));
        if (!tarjeta || tarjeta.saldo!==saldoEsperado || !Number.isSafeInteger(importe) || importe<0 || importe>tarjeta.saldo) return false;
        tarjeta.saldo-=importe;
        return guardar(datos);
    }
    function borrarAgotadas() {
        return guardar(leer().filter(r=>r.saldo>0));
    }
    return {clave,leer,crear,buscar,esCodigo,utilizar,borrarAgotadas,mensajes};
})();

/* ==================================================
   CLUB SUCRÉ — fidelidad de demostración, un perfil local
   Puntos sin valor monetario; no se acreditan compras reales.
   ================================================== */
const sucreClub = (() => {
    const clave = 'sucreCherryClub';
    const costo = 100;
    const descuento = 10;
    const idValido = id => typeof id === 'string' && /^[a-z0-9-]{1,64}$/i.test(id);
    const esCodigo = codigo => /^SCC[A-F0-9]{12}$/.test(String(codigo || '').trim().toUpperCase());
    function vacio() { return { puntos:0, historicos:0, pedidos:[], cupones:[], movimientos:[] }; }
    function leer() {
        try {
            const d = JSON.parse(localStorage.getItem(clave));
            if (!d || !Number.isSafeInteger(d.puntos) || !Number.isSafeInteger(d.historicos) ||
                d.puntos < 0 || d.historicos < d.puntos || !Array.isArray(d.pedidos) ||
                !Array.isArray(d.cupones) || !Array.isArray(d.movimientos)) return vacio();
            return {
                puntos:d.puntos,historicos:d.historicos,
                pedidos:[...new Set(d.pedidos.filter(idValido))],
                cupones:d.cupones.filter(c=>c && esCodigo(c.codigo) && typeof c.usado==='boolean'),
                movimientos:d.movimientos.filter(m=>m && ['pedido','canje'].includes(m.tipo) &&
                    Number.isSafeInteger(m.puntos) && Number.isFinite(m.fecha) && !Number.isNaN(new Date(m.fecha).getTime()) &&
                    (m.tipo==='pedido' ? m.puntos>0 : m.puntos===-costo)).slice(0,50)
            };
        } catch { return vacio(); }
    }
    function guardar(datos) {
        try { localStorage.setItem(clave,JSON.stringify(datos)); return true; } catch { return false; }
    }
    function nivel(total) { return total>=500?'or':total>=200?'ambre':'eclat'; }
    function acreditar(pedido) {
        if (!sucrePerfil.activo() || !pedido || !idValido(pedido.id) ||
            !Number.isSafeInteger(pedido.total) || pedido.total < 0) return 0;
        const puntos=Math.floor(pedido.total/100);
        if(!puntos) return 0;
        const d=leer();
        if(d.pedidos.includes(pedido.id)) return 0;
        if(!Number.isSafeInteger(d.puntos+puntos)||!Number.isSafeInteger(d.historicos+puntos)) return null;
        d.puntos+=puntos;d.historicos+=puntos;d.pedidos.push(pedido.id);
        d.movimientos.unshift({tipo:'pedido',puntos,fecha:Date.now()});
        d.movimientos=d.movimientos.slice(0,50);
        return guardar(d)?puntos:null;
    }
    function crearCodigo() {
        const bytes=new Uint8Array(6);
        if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(bytes);
        else for(let i=0;i<bytes.length;i++) bytes[i]=Math.floor(Math.random()*256);
        return 'SCC'+Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
    }
    function canjear() {
        if(!sucrePerfil.activo())return {error:'sesion'};
        const d=leer();
        if(d.puntos<costo)return {error:'puntos'};
        let codigo;
        do {codigo=crearCodigo();} while(d.cupones.some(c=>c.codigo===codigo));
        d.puntos-=costo;
        d.cupones.unshift({codigo,usado:false});
        d.movimientos.unshift({tipo:'canje',puntos:-costo,fecha:Date.now()});
        d.movimientos=d.movimientos.slice(0,50);
        return guardar(d)?{codigo}:{error:'guardar'};
    }
    function disponible(codigo) {
        return sucrePerfil.activo() && esCodigo(codigo) &&
            leer().cupones.some(c=>c.codigo===String(codigo).trim().toUpperCase()&&!c.usado);
    }
    function utilizar(codigo) {
        if(!sucrePerfil.activo()) return false;
        const d=leer();
        const cupon=d.cupones.find(c=>c.codigo===String(codigo).trim().toUpperCase()&&!c.usado);
        if(!cupon)return false;
        cupon.usado=true;
        return guardar(d);
    }
    function reiniciar() { return guardar(vacio()); }
    return { clave,costo,descuento,leer,nivel,acreditar,canjear,disponible,utilizar,esCodigo,reiniciar };
})();

/* ==================================================
   CUPONES DE DEMOSTRACIÓN
   Un cupón por pedido, sobre el subtotal completo del carrito.
   ================================================== */
const sucreCupones = (() => {
    const clave = 'sucreCherryCupon';
    const codigos = Object.freeze({ SUCRE10: 10, BIENVENUE15: 15 });
    function normalizar(valor) { return String(valor ?? '').trim().toUpperCase(); }
    function valido(valor) { return Object.hasOwn(codigos, normalizar(valor)) || (sucreRegalos.buscar(valor)?.saldo ?? 0) > 0 || sucreClub.disponible(valor); }
    function leer() {
        try {
            const codigo = normalizar(localStorage.getItem(clave));
            return valido(codigo) ? codigo : '';
        } catch { return ''; }
    }
    function aplicar(valor) {
        const codigo = normalizar(valor);
        if (!valido(codigo)) return 'invalido';
        try { localStorage.setItem(clave, codigo); return 'aplicado'; } catch { return 'error'; }
    }
    function quitar() {
        try { localStorage.removeItem(clave); return true; } catch { return false; }
    }
    function calcular(subtotal, codigo = leer()) {
        // Todos los importes son enteros en pesos chilenos.
        const base = Number.isSafeInteger(subtotal) && subtotal >= 0 ? subtotal : 0;
        codigo = valido(codigo) ? normalizar(codigo) : '';
        const tarjeta = codigo ? sucreRegalos.buscar(codigo) : null;
        const club = codigo ? sucreClub.disponible(codigo) : false;
        const porcentaje = club ? sucreClub.descuento : codigo && !tarjeta ? codigos[codigo] : 0;
        const descuento = tarjeta ? Math.min(base, tarjeta.saldo) : Math.min(base, Math.round(base * porcentaje / 100));
        return { subtotal: base, codigo, porcentaje, descuento, total: base - descuento, regalo: !!tarjeta, saldo: tarjeta?.saldo ?? 0, club };
    }
    return { clave, codigos, normalizar, valido, leer, aplicar, quitar, calcular };
})();

// Desglose histórico: los pedidos anteriores sin cupón siguen intactos.
function detalleCuponPedido(pedido) {
    if (typeof pedido.cupon !== 'string' || !/^[A-Z0-9]{1,30}$/.test(pedido.cupon) || !Number.isSafeInteger(pedido.descuento) ||
        pedido.descuento <= 0 || !Number.isSafeInteger(pedido.subtotal) ||
        pedido.subtotal - pedido.descuento !== pedido.total) return null;
    const bloque = document.createElement('div');
    bloque.className = 'order-coupon-detail';
    const formato = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
    for (const [nombre, importe] of [
        ['Subtotal', formato.format(pedido.subtotal)],
        [sucreRegalos.esCodigo(pedido.cupon) ? 'Saldo utilizado' : 'Descuento', '−' + formato.format(pedido.descuento)],
        [sucreRegalos.esCodigo(pedido.cupon) ? 'Tarjeta aplicada' : 'Cupón aplicado', pedido.cupon]
    ]) {
        const fila = document.createElement('div');
        const etiqueta = document.createElement('span');
        etiqueta.textContent = nombre;
        const valor = document.createElement('strong');
        valor.textContent = importe;
        fila.append(etiqueta, valor);
        bloque.append(fila);
    }
    return bloque;
}

/* ==================================================
   COMPROBANTES DE PEDIDOS SIMULADOS
   La referencia y los importes se guardan como instantánea.
   El comprobante de un visitante vive solo en sessionStorage.
   ================================================== */
const sucreComprobante = (() => {
    const clave = 'sucreCherryComprobanteTemporal';
    const entero = n => Number.isSafeInteger(n) && n >= 0;
    const idValido = id => typeof id === 'string' && /^[a-z0-9-]{1,64}$/i.test(id);
    function validar(pedido) {
        if (!pedido || !idValido(pedido.id) || !Number.isFinite(pedido.fecha) ||
            Number.isNaN(new Date(pedido.fecha).getTime()) || !Array.isArray(pedido.productos) ||
            !pedido.productos.length || pedido.productos.length > 500 || !entero(pedido.total)) return null;
        const productos = [];
        for (const item of pedido.productos) {
            if (!item || typeof item.nombre !== 'string' || !item.nombre.trim() ||
                !Number.isSafeInteger(item.cantidad) || item.cantidad < 1 || item.cantidad > 99 ||
                !entero(item.precio) || item.precio > 999999999) return null;
            const pack = Number.isInteger(item.unidadesBandeja) && item.unidadesBandeja > 1 && item.unidadesBandeja <= 100 ? item.unidadesBandeja : 1;
            productos.push({ nombre: item.nombre.trim().slice(0, 150), cantidad: item.cantidad,
                precio: item.precio, unidadesBandeja: pack,
                claveProducto: Object.hasOwn(products, item.claveProducto) ? item.claveProducto : '' });
        }
        const subtotal = productos.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
        if (!entero(subtotal) || pedido.total > subtotal) return null;
        const descuento = subtotal - pedido.total;
        if ((pedido.subtotal !== undefined && pedido.subtotal !== subtotal) ||
            (pedido.descuento !== undefined && pedido.descuento !== descuento)) return null;
        const cupon = typeof pedido.cupon === 'string' && /^[A-Z0-9]{1,30}$/.test(pedido.cupon) ? pedido.cupon : '';
        return { id: pedido.id, fecha: pedido.fecha, total: pedido.total, subtotal, descuento, cupon, productos };
    }
    function crear(carrito, resumen) {
        return validar({
            id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9),
            fecha: Date.now(), subtotal: resumen.subtotal, descuento: resumen.descuento,
            total: resumen.total, cupon: resumen.codigo, productos: carrito
        });
    }
    function temporal(pedido) {
        try { sessionStorage.setItem(clave, JSON.stringify(pedido)); return true; } catch { return false; }
    }
    function leer(id) {
        if (!idValido(id)) return null;
        if (sucrePerfil.activo()) {
            const guardado = sucrePerfil.pedidos().find(p => p.id === id);
            if (guardado) return validar(guardado);
        }
        try {
            const ultimo = validar(JSON.parse(sessionStorage.getItem(clave)));
            return ultimo?.id === id ? ultimo : null;
        } catch { return null; }
    }
    function enlace(id) { return 'comprobante.html?pedido=' + encodeURIComponent(id); }
    return { validar, crear, temporal, leer, enlace };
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
        try {
            localStorage.setItem(clave, valor);
            if (clave === claves.pedidos || clave === claves.sesion) document.dispatchEvent(new Event('sucre-notificaciones-actualizar'));
            return true;
        } catch { return false; }
    }
    function alias() { return leer(claves.alias) || ''; }
    function activo() { return !!alias() && leer(claves.sesion) === 'activa'; }
    function avatar() {
        const valor = leer(claves.avatar);
        return Object.hasOwn(avatares, valor) ? valor : 'cherry';
    }
    function cerrar() {
        try { localStorage.removeItem(claves.sesion); document.dispatchEvent(new Event('sucre-notificaciones-actualizar')); return true; } catch { return false; }
    }
    function guardarPerfil(nombre, icono) {
        if (!activo() || !nombre || nombre.length > 32 || !Object.hasOwn(avatares, icono)) return false;
        return escribir(claves.alias, nombre) && escribir(claves.avatar, icono);
    }
    function favoritos() {
        return lista(claves.favoritos).filter(p => p && typeof p.id === 'string'
            && /^[a-z0-9-]+$/.test(p.id) && typeof p.nombre === 'string'
            && ['pasteles.html','cupcakes.html','eclairs.html','boulangerie.html','sorpresas.html','temporada.html','ediciones.html','complementos.html'].includes(p.ruta));
    }
    function alternarFavorito(producto) {
        const datos = favoritos();
        const guardado = datos.some(p => p.id === producto.id);
        const nuevos = guardado ? datos.filter(p => p.id !== producto.id) : [...datos, producto];
        if (!escribir(claves.favoritos, JSON.stringify(nuevos))) return null;
        document.dispatchEvent(new Event('sucre-favoritos-actualizados'));
        return !guardado;
    }
    // Importar una selección explícita, sin borrar favoritos ni duplicar productos.
    function agregarFavoritos(ids) {
        if (!Array.isArray(ids)) return null;
        const datos = favoritos();
        const guardados = new Set(datos.map(p => p.id));
        const nuevos = [];
        for (const id of ids) {
            if (typeof id !== 'string' || !Object.hasOwn(products, id) || guardados.has(id)) continue;
            guardados.add(id);
            nuevos.push({id, nombre: products[id], ruta: id.split('-')[0] + '.html'});
        }
        if (!nuevos.length) return 0;
        if (!escribir(claves.favoritos, JSON.stringify([...datos, ...nuevos]))) return null;
        document.dispatchEvent(new Event('sucre-favoritos-actualizados'));
        return nuevos.length;
    }
    // Estados de seguimiento: simulación manual, sin servidor ni envío real.
    const etapasPedido = [
        { id: 'confirmado', nombre: 'Confirmado', descripcion: 'El pedido de prueba se registró.' },
        { id: 'preparacion', nombre: 'En preparación', descripcion: 'Se simula la preparación de tus creaciones.' },
        { id: 'listo', nombre: 'Listo para recoger', descripcion: 'El pedido simulado está listo.' },
        { id: 'finalizado', nombre: 'Finalizado', descripcion: 'La simulación ha concluido.' }
    ];
    function normalizarPedido(p) {
        // Los pedidos históricos anteriores ya estaban confirmados.
        const estado = etapasPedido.some(e => e.id === p.estado) ? p.estado : 'confirmado';
        const historial = { confirmado: p.fecha };
        for (const etapa of etapasPedido) {
            const fecha = p.historialEstados?.[etapa.id];
            if (Number.isFinite(fecha) && !Number.isNaN(new Date(fecha).getTime())) historial[etapa.id] = fecha;
        }
        return { ...p, estado, historialEstados: historial };
    }
    function pedidos() {
        return lista(claves.pedidos).filter(p => p && typeof p.id === 'string'
            && Number.isFinite(p.fecha) && Number.isSafeInteger(p.total) && p.total >= 0
            && Array.isArray(p.productos)).map(normalizarPedido);
    }
    function avanzarPedido(id) {
        if (!activo()) return null;
        return avanzarPedidoDemo(id);
    }
    function avanzarPedidoDemo(id) {
        const datos = pedidos();
        const pedido = datos.find(p => p.id === id);
        if (!pedido) return null;
        const actual = etapasPedido.findIndex(e => e.id === pedido.estado);
        if (actual < 0 || actual >= etapasPedido.length - 1) return null;
        const siguiente = etapasPedido[actual + 1].id;
        pedido.estado = siguiente;
        pedido.historialEstados[siguiente] = Date.now();
        return escribir(claves.pedidos, JSON.stringify(datos)) ? siguiente : null;
    }
    function guardarPedido(carrito, total, resumen = null, comprobante = null) {
        if (!activo()) return null; // Las simulaciones de visitantes no se guardan.
        const nuevo = {
            id: comprobante?.id || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
            fecha: comprobante?.fecha ?? Date.now(),
            estado: 'confirmado',
            historialEstados: { confirmado: comprobante?.fecha ?? Date.now() },
            total,
            subtotal: resumen?.subtotal ?? total,
            descuento: resumen?.descuento ?? 0,
            cupon: resumen?.codigo || '',
            productos: carrito.map(p => ({
                nombre: p.nombre,
                cantidad: p.cantidad,
                unidadesBandeja: p.unidadesBandeja || 1,
                claveProducto: p.claveProducto || '',
                precio: p.precio
            }))
        };
        return escribir(claves.pedidos, JSON.stringify([nuevo, ...pedidos()].slice(0, 30)));
    }
    function vaciarPedidos() {
        return activo() && escribir(claves.pedidos, '[]');
    }
    return { alias, activo, avatar, avatares, cerrar, guardarPerfil, favoritos, alternarFavorito, agregarFavoritos,
        pedidos, guardarPedido, vaciarPedidos, etapasPedido, avanzarPedido, avanzarPedidoDemo };
})();

/* ==================================================
   VOLVER A PEDIR
   Consultar el catálogo actual; nunca cobrar ni confirmar pedidos automáticamente.
   ================================================== */
const sucreRepetirPedido = (() => {
    const LIMITE=99;
    function claveItem(item){
        if(typeof item?.claveProducto==='string'&&Object.hasOwn(products,item.claveProducto))return item.claveProducto;
        // Historial antiguo: solo identificar nombres canónicos exactos y únicos.
        if(item?.claveProducto||typeof item?.nombre!=='string')return '';
        const ids=Object.keys(products).filter(id=>products[id]===item.nombre);
        return ids.length===1?ids[0]:'';
    }
    function agrupar(pedido){
        const grupos=new Map(),omitidos=[];
        for(const item of Array.isArray(pedido?.productos)?pedido.productos.slice(0,200):[]){
            if(!item||typeof item.nombre!=='string')continue;
            const id=claveItem(item);
            const pack=item.unidadesBandeja??1;
            const cantidad=item.cantidad;
            const nombre=item.nombre.slice(0,140);
            if(!id||!Number.isSafeInteger(cantidad)||cantidad<1||cantidad>LIMITE||!Number.isInteger(pack)||pack<1||pack>100){
                omitidos.push({id:'',nombre,cantidad:0,solicitada:0,pack:1,motivo:'No se pudo identificar este producto del historial.'});
                continue;
            }
            const previo=grupos.get(id);
            if(previo){
                previo.solicitada+=cantidad;
                if(previo.pack!==pack)previo.incompatible=true;
                if(previo.anterior!==item.precio)previo.anterior=null;
            }else grupos.set(id,{id,nombre,solicitada:cantidad,pack,anterior:sucreAdminCatalogo.precioValido(item.precio)?item.precio:null});
        }
        return {grupos:[...grupos.values()],omitidos};
    }
    function fotoSegura(valor){
        try{
            const ruta=decodeURIComponent(valor||'');
            return /^img\/[^?#\\]+\.(png|jpe?g|webp|avif|gif|svg)$/i.test(ruta)&&
                !ruta.split('/').some(s=>s==='..'||s==='.')?valor:'';
        }catch{return '';}
    }
    // Solo se consulta el HTML de las colecciones que contiene el pedido.
    async function cargar(pedido){
        const datos=new Map(),verificadas=new Set();
        const grupos=agrupar(pedido).grupos;
        const categorias=[...new Set(grupos.map(g=>g.id.split('-')[0]))];
        await Promise.all(categorias.map(async cat=>{
            try{
                const r=await fetch(cat+'.html',{cache:'no-store',signal:AbortSignal.timeout(5000)});
                if(!r.ok)return;
                const doc=new DOMParser().parseFromString(await r.text(),'text/html');
                const tarjetas=doc.querySelectorAll('.product');
                tarjetas.forEach((tarjeta,i)=>{
                    const id=sucreCatalogo.claveTarjeta(tarjeta,cat,i);
                    if(!Object.hasOwn(products,id)||!grupos.some(g=>g.id===id))return;
                    const nombre=tarjeta.querySelector('h3')?.textContent.trim()||'';
                    const precioBase=sucreCatalogo.precio(tarjeta.querySelector('.price')?.textContent);
                    const pack=Number(tarjeta.dataset.unidadesBandeja||1);
                    if(!nombre||precioBase===null||!Number.isSafeInteger(pack)||pack<1||pack>100||
                        (cat==='boulangerie'&&pack===1)||!tarjeta.querySelector('.product-visual'))return;
                    datos.set(id,{id:cat+'.html:'+i+':'+nombre,claveProducto:id,nombre,precioBase,unidadesBandeja:pack,
                        imagen:fotoSegura(tarjeta.querySelector('.product-visual img')?.getAttribute('src'))});
                });
                verificadas.add(cat);
            }catch{} // Sin Live Server no se recuperan precios antiguos.
        }));
        return {datos,verificadas};
    }
    function planificar(pedido,catalogo,carrito){
        const {grupos,omitidos}=agrupar(pedido);
        const cambios=sucreAdminCatalogo.leer();
        const filas=grupos.map(g=>{
            const ficha=catalogo.datos.get(g.id);
            const actual=ficha?{...ficha,precio:cambios[g.id]?.precio??ficha.precioBase}:null;
            const base={...g,nombre:actual?.nombre||g.nombre,actual,cantidad:0,motivo:''};
            if(g.incompatible)return {...base,motivo:'La presentación del historial no es compatible.'};
            if(sucreCatalogo.estado(g.id)!=='disponible')return {...base,motivo:'No disponible actualmente.'};
            if(!actual)return {...base,motivo:catalogo.verificadas.has(g.id.split('-')[0])
                ?'No se encontró un precio o presentación actual.':'No se pudo consultar el catálogo. Abre el proyecto con Live Server.'};
            if(actual.unidadesBandeja!==g.pack)return {...base,motivo:'Cambió la cantidad por bandeja o presentación. Consulta el producto.'};
            const existentes=carrito.filter(p=>sucreCatalogo.claveCarrito(p)===g.id);
            if(existentes.some(p=>(p.unidadesBandeja||1)!==g.pack))return {...base,motivo:'La presentación del carrito es diferente. Revisa el producto.'};
            const ya=existentes.reduce((n,p)=>n+p.cantidad,0);
            const maximo=Math.min(LIMITE,sucreAdminCatalogo.existencia(g.id));
            const cantidad=Math.min(g.solicitada,Math.max(0,maximo-ya));
            const motivo=cantidad<g.solicitada?(maximo<LIMITE?'Existencias insuficientes.':'Se alcanzó el límite del carrito.') : '';
            return {...base,cantidad,motivo};
        }).concat(omitidos);
        const total=filas.reduce((s,f)=>s+(f.cantidad&&f.actual?f.cantidad*f.actual.precio:0),0);
        const cantidad=filas.reduce((s,f)=>s+f.cantidad,0);
        // Comparar siempre las condiciones antes de confirmar.
        const firma=JSON.stringify(filas.map(f=>[f.id,f.nombre,f.solicitada,f.cantidad,f.pack,f.actual?.precio??null,f.actual?.precioBase??null,f.actual?.id??'',f.motivo]));
        return {filas,total,cantidad,firma};
    }
    function combinar(carrito,plan){
        const copia=carrito.map(p=>({...p}));
        for(const fila of plan.filas){
            if(!fila.cantidad||!fila.actual)continue;
            const nuevo=fila.actual;
            const existente=copia.find(p=>sucreCatalogo.claveCarrito(p)===nuevo.claveProducto);
            if(existente){
                // Conservar identificador de la fila antigua, evitando duplicados.
                const cantidad=existente.cantidad+fila.cantidad,id=existente.id;
                Object.assign(existente,nuevo,{id,cantidad});
            }else copia.push({...nuevo,cantidad:fila.cantidad});
        }
        return copia;
    }
    return {agrupar,cargar,planificar,combinar};
})();
let sucreRepetirCarrito=null;
let sucreBandejaCarrito=null;
const sucreBandeja = (() => {
    const categorias=['pasteles','cupcakes','eclairs','temporada','ediciones'];
    const admitido=id=>typeof id==='string'&&Object.hasOwn(products,id)&&categorias.includes(id.split('-')[0]);
    function pedido(seleccion){
        return {productos:seleccion.map(p=>({claveProducto:p.id,nombre:products[p.id],cantidad:p.cantidad,unidadesBandeja:1,precio:p.precio}))};
    }
    function validar(seleccion,capacidad){
        if(![6,12].includes(capacidad)||!Array.isArray(seleccion)||!seleccion.length)return false;
        const ids=new Set();
        return seleccion.every(p=>{
            if(!p||!admitido(p.id)||ids.has(p.id)||!Number.isSafeInteger(p.cantidad)||p.cantidad<1||
                p.cantidad>capacidad||!sucreAdminCatalogo.precioValido(p.precio))return false;
            ids.add(p.id);return true;
        })&&seleccion.reduce((n,p)=>n+p.cantidad,0)===capacidad;
    }
    function planValido(plan,seleccion,capacidad){
        return plan.cantidad===capacidad&&plan.filas.length===seleccion.length&&plan.filas.every(f=>{
            const esperado=seleccion.find(p=>p.id===f.id);
            return esperado&&f.cantidad===esperado.cantidad&&f.actual?.unidadesBandeja===1
                &&f.actual.precio===esperado.precio&&!f.motivo;
        });
    }
    return {categorias,admitido,pedido,validar,planValido};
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
    let preciosActualizados = false;
    let cantidadesActualizadas = false;
    const esPanaderia = id => id.startsWith('boulangerie.html:');
    const piezasPorCompra = p => Number.isInteger(p.unidadesBandeja) && p.unidadesBandeja > 1 && p.unidadesBandeja <= 100 ? p.unidadesBandeja : 1;
    const piezasTotales = p => p.cantidad * piezasPorCompra(p);
    const totalUnidades = productos => productos.reduce((suma, p) => suma + piezasTotales(p), 0);
    const textoBandejas = n => n + (n === 1 ? ' bandeja' : ' bandejas');
    const textoUnidades = n => n + (n === 1 ? ' unidad' : ' unidades');

    function recuperarCarrito() {
        try {
            const datos = JSON.parse(localStorage.getItem(clave));
            const grupos = new Map();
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
                .map(p => {
                    const claveProducto = sucreCatalogo.claveCarrito(p);
                    const precioBase = sucreAdminCatalogo.precioValido(p.precioBase) ? p.precioBase : p.precio;
                    const precio = sucreAdminCatalogo.leer()[claveProducto]?.precio ?? precioBase;
                    if (precio !== p.precio) preciosActualizados = true;
                    const grupo = claveProducto || p.id;
                    const anterior = grupos.get(grupo) || 0;
                    const limite = Math.min(LIMITE,sucreAdminCatalogo.existencia(claveProducto));
                    const cantidad = Math.min(p.cantidad,Math.max(0,limite-anterior));
                    grupos.set(grupo,anterior+cantidad);
                    if (cantidad !== p.cantidad) cantidadesActualizadas = true;
                    return { ...p, claveProducto, precioBase, precio, cantidad, unidadesBandeja: esPanaderia(p.id) ? piezasPorCompra(p) : 1 };
                }).filter(p => p.cantidad > 0);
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
        'sorpresas.html': 'La Boîte Surprise',
        'temporada.html': 'De temporada',
        'ediciones.html': 'Ediciones especiales',
        'complementos.html': 'Complementos'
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
                <div class="cart-coupon-discount" hidden><span>Descuento</span><strong></strong></div>
                <div class="cart-total"><span>Total</span><strong aria-live="polite" aria-atomic="true">$0</strong></div>
                <a class="login-button cart-extras-link" href="complementos.html" hidden>Añadir complementos ↗</a>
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
        if (!sucrePreferencias.sonido()) return;
        try {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if (!Audio) return;
            contextoAudio ||= new Audio();
            const ctx = contextoAudio;
            const tocar = () => {
                if (!sucrePreferencias.sonido()) return;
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
        const precioBase = tarjeta.dataset.precioBase === undefined ? precio : Number(tarjeta.dataset.precioBase);
        const unidadesBandeja = Number(tarjeta.dataset.unidadesBandeja || 1);
        const esBandeja = unidadesBandeja > 1;
        const coleccion = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
        const claveProducto = sucreCatalogo.claveTarjeta(tarjeta, coleccion, i);
        const stock = sucreCatalogo.estado(claveProducto);
        const limiteCompra = () => Math.min(LIMITE,sucreAdminCatalogo.existencia(claveProducto));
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
                mas.disabled = cantidadElegida >= limiteCompra();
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
                cantidadElegida = Math.max(1,Math.min(limiteCompra(), cantidadElegida + 1));
                actualizarSelector();
            });
            actualizarSelector();
        } else {
            agregar.setAttribute('aria-label', 'Añadir ' + nombre);
        }
        agregar.addEventListener('click', () => {
            if (sucreCatalogo.estado(claveProducto) !== 'disponible') return;
            const id = location.pathname.split('/').pop() + ':' + i + ':' + nombre;
            const existente = carrito.find(p => sucreCatalogo.claveCarrito(p) === claveProducto || p.id === id);
            const ya = carrito.filter(p=>sucreCatalogo.claveCarrito(p) === claveProducto || p.id === id).reduce((n,p)=>n+p.cantidad,0);
            const cantidadDisponible = Math.max(0, limiteCompra() - ya);
            const cantidadAñadida = Math.min(cantidadElegida, cantidadDisponible);
            if (!cantidadAñadida) {
                aviso.textContent = limiteCompra() < LIMITE ? 'Existencias insuficientes.' : 'Máximo de ' + LIMITE + (esBandeja ? ' bandejas' : ' unidades') + ' por producto.';
                aviso.classList.add('show');
                clearTimeout(temporizadorAviso);
                temporizadorAviso = setTimeout(() => aviso.classList.remove('show'), 2600);
                return;
            }
            if (existente) {
                existente.cantidad += cantidadAñadida;
                existente.claveProducto = claveProducto;
                existente.precio = precio;
                existente.precioBase = precioBase;
                existente.unidadesBandeja = unidadesBandeja;
                existente.imagen = imagen?.getAttribute('src') || '';
            } else carrito.push({id, claveProducto, nombre, precio, precioBase, imagen:imagen?.getAttribute('src') || '', cantidad:cantidadAñadida, unidadesBandeja});
            actualizar();
            const añadido = esBandeja
                ? `${textoBandejas(cantidadAñadida)} de ${nombre} (${textoUnidades(cantidadAñadida * unidadesBandeja)})`
                : `${cantidadAñadida} × ${nombre}`;
            mostrarAviso(añadido, totalUnidades(carrito));
            if (cantidadAñadida < cantidadElegida) { const nota=document.createElement('span'); nota.textContent='Existencias insuficientes.'; aviso.append(document.createElement('br'),nota); }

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
            const idProducto = sucreCatalogo.claveCarrito(p);
            const mismoProducto = x => idProducto ? sucreCatalogo.claveCarrito(x)===idProducto : x.id===p.id;
            const maximo = () => Math.max(0,Math.min(LIMITE,sucreAdminCatalogo.existencia(idProducto)) -
                carrito.filter(x=>x!==p && mismoProducto(x)).reduce((n,x)=>n+x.cantidad,0));
            mas.disabled = p.cantidad >= maximo();
            function cambiarCantidad(paso) {
                if(paso>0 && (p.cantidad>=maximo() || sucreCatalogo.estado(idProducto)!=='disponible')) return;
                const indice = carrito.indexOf(p);
                p.cantidad = Math.min(maximo(), p.cantidad + paso);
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
        const calculo = sucreCupones.calcular(total);
        const descuentoCarrito = panel.querySelector('.cart-coupon-discount');
        descuentoCarrito.hidden = !calculo.codigo || !carrito.length;
        descuentoCarrito.querySelector('span').textContent = calculo.regalo ? 'Saldo utilizado' : 'Descuento';
        descuentoCarrito.querySelector('strong').textContent = '−' + formato.format(calculo.descuento);
        const totalFormateado = formato.format(calculo.total);
        if (totalVisible.textContent !== totalFormateado) totalVisible.textContent = totalFormateado;
        const contador = boton.querySelector('.cart-count');
        if (contador) { contador.textContent = unidades; contador.hidden = unidades === 0; }
        boton.setAttribute('aria-label', 'Carrito: ' + textoUnidades(unidades));
        confirmar.disabled = unidades === 0;
        panel.querySelector('.cart-extras-link').hidden = !carrito.length || location.pathname.endsWith('/complementos.html');
        renderizarPedido();
        try { localStorage.setItem(clave, JSON.stringify(carrito)); } catch (error) { console.warn('Carrito no guardado', error); }
        if (bandejasObsoletas || productosNoDisponibles || preciosActualizados || cantidadesActualizadas) {
            const mensajes = [];
            if (bandejasObsoletas) mensajes.push('Boulangerie ahora se vende por bandejas. Vuelve a añadir los productos de panadería anteriores.');
            if (productosNoDisponibles) mensajes.push('Se retiraron del carrito los productos que ya no están disponibles.');
            if (preciosActualizados) mensajes.push('Se actualizaron los precios de tu carrito.');
            if (cantidadesActualizadas) mensajes.push('Se ajustaron las cantidades del carrito a las existencias disponibles.');
            cantidadesActualizadas = false;
            preciosActualizados = false;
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
        const calculo = sucreCupones.calcular(total);
        checkout.querySelector('#checkout-total').textContent = formato.format(calculo.total);
        mostrarCupon(calculo);
        checkout.querySelector('#checkout-count').textContent = textoUnidades(unidades);
        const hayProductos = carrito.length > 0;
        contenido.hidden = !hayProductos;
        vacio.hidden = hayProductos || pedidoFinalizado;
        exito.hidden = !pedidoFinalizado || hayProductos;
    }
    // Campo de cupón en el resumen del pedido, sin modificar pedido.html.
    let cuponUI = null;
    let cuponMostrado = '';
    let descuentoMostrado = 0;
    let saldoMostrado = 0;
    function mostrarCupon(calculo) {
        if (!cuponUI) return;
        cuponMostrado = calculo.codigo;
        descuentoMostrado = calculo.descuento;
        saldoMostrado = calculo.saldo;
        cuponUI.subtotal.textContent = formato.format(calculo.subtotal);
        cuponUI.descuento.textContent = '−' + formato.format(calculo.descuento);
        cuponUI.filaDescuento.hidden = !calculo.codigo;
        cuponUI.filaDescuento.querySelector('span').textContent = calculo.regalo ? 'Saldo utilizado' : 'Descuento';
        cuponUI.activo.hidden = !calculo.codigo;
        cuponUI.codigo.textContent = calculo.codigo ? calculo.codigo + ' · ' + (calculo.regalo ? formato.format(calculo.saldo) : calculo.porcentaje + '%') : '';
        if (document.activeElement !== cuponUI.campo) cuponUI.campo.value = calculo.codigo;
    }
    function crearCuponUI() {
        const total = checkout.querySelector('.checkout-total');
        if (!total) return;
        const bloque = document.createElement('div');
        bloque.className = 'checkout-coupon';
        bloque.innerHTML = `
            <form class="coupon-form">
                <label for="coupon-code">Cupón o tarjeta de regalo</label>
                <div class="coupon-controls">
                    <input id="coupon-code" type="text" placeholder="Ej. SUCRE10" maxlength="30" autocomplete="off" autocapitalize="characters" spellcheck="false">
                    <button type="submit" class="login-button">Aplicar</button>
                </div>
            </form>
            <p class="coupon-hint">Cupones de prueba: SUCRE10 (10%) o BIENVENUE15 (15%). También puedes aplicar una tarjeta de regalo o una recompensa del Club Sucré. No acumulables.</p>
            <div class="coupon-active" hidden>
                <span class="coupon-code"></span>
                <button type="button" class="coupon-remove">Quitar código</button>
            </div>
            <p class="coupon-status" role="status" aria-live="polite"></p>
            <div class="checkout-detail coupon-subtotal"><span>Subtotal</span><strong>$0</strong></div>
            <div class="checkout-detail coupon-discount" hidden><span>Descuento</span><strong>$0</strong></div>`;
        total.before(bloque);
        const campo = bloque.querySelector('#coupon-code');
        const estadoCupon = bloque.querySelector('.coupon-status');
        cuponUI = {
            campo, activo: bloque.querySelector('.coupon-active'),
            codigo: bloque.querySelector('.coupon-code'),
            subtotal: bloque.querySelector('.coupon-subtotal strong'),
            descuento: bloque.querySelector('.coupon-discount strong'),
            filaDescuento: bloque.querySelector('.coupon-discount')
        };
        bloque.querySelector('form').addEventListener('submit', e => {
            e.preventDefault();
            if (!carrito.length) return;
            const resultado = sucreCupones.aplicar(campo.value);
            if (resultado === 'aplicado') {
                campo.value = sucreCupones.leer();
                actualizar();
                estadoCupon.textContent = 'Código aplicado correctamente.';
            } else {
                estadoCupon.textContent = resultado === 'invalido' ? 'El código no es válido.' : 'No se pudo guardar el código.';
            }
        });
        bloque.querySelector('.coupon-remove').addEventListener('click', () => {
            if (!sucreCupones.quitar()) { estadoCupon.textContent = 'No se pudo quitar el código.'; return; }
            campo.value = '';
            actualizar();
            estadoCupon.textContent = 'Código eliminado.';
            campo.focus();
        });
    }
    if (checkout) {
        crearCuponUI();
        checkout.querySelector('#checkout-edit').addEventListener('click', abrirCarrito);
        checkout.querySelector('#checkout-confirm').addEventListener('click', () => {
            if (!carrito.length || pedidoFinalizado) return;
            // No confirmar silenciosamente con los precios de otra pestaña.
            if (catalogoAlCargar !== JSON.stringify(sucreAdminCatalogo.leer())) {
                location.reload();
                return;
            }
            if (!sucreAdminCatalogo.planInventario(carrito)) {
                carrito = recuperarCarrito();
                actualizar();
                checkout.querySelector('#checkout-status').textContent = 'Las existencias cambiaron. Revisa tu carrito antes de confirmar.';
                return;
            }
            const subtotal = carrito.reduce((s, p) => s + p.precio * p.cantidad, 0);
            const calculo = sucreCupones.calcular(subtotal);
            if (cuponMostrado !== calculo.codigo || descuentoMostrado !== calculo.descuento || saldoMostrado !== calculo.saldo) {
                actualizar();
                checkout.querySelector('#checkout-status').textContent = 'El código o saldo cambió. Revisa el total antes de confirmar.';
                return;
            }
            const total = calculo.total;
            const comprobante = sucreComprobante.crear(carrito, calculo);
            try {
                localStorage.setItem(clave, '[]');
            } catch {
                checkout.querySelector('#checkout-status').textContent = 'No se ha podido completar la simulación. Revisa los permisos del navegador.';
                return;
            }
            const revertirInventario = sucreAdminCatalogo.reservar(carrito,comprobante?.id || '');
            if (!revertirInventario) {
                actualizar();
                checkout.querySelector('#checkout-status').textContent = 'No se pudo actualizar el inventario. Revisa las existencias.';
                return;
            }
            // Si no se puede descontar el saldo, recuperar el carrito en memoria y conservar el pedido sin confirmar.
            if (calculo.regalo && !sucreRegalos.utilizar(calculo.codigo, calculo.descuento, calculo.saldo)) {
                const revertido = revertirInventario();
                actualizar();
                if (!revertido) { checkout.querySelector('#checkout-status').textContent = 'Revisa el inventario en administración.'; return; }
                checkout.querySelector('#checkout-status').textContent = 'No se pudo utilizar el saldo. Revisa el código antes de confirmar.';
                return;
            }
            if (calculo.club && calculo.descuento > 0 && !sucreClub.utilizar(calculo.codigo)) {
                const revertido = revertirInventario();
                actualizar();
                if (!revertido) { checkout.querySelector('#checkout-status').textContent = 'Revisa el inventario en administración.'; return; }
                checkout.querySelector('#checkout-status').textContent = 'No se pudo utilizar la recompensa. Revisa el código.';
                return;
            }
            catalogoAlCargar = JSON.stringify(sucreAdminCatalogo.leer());
            // Registrar solamente simulaciones confirmadas con un perfil activo.
            const guardado = sucrePerfil.guardarPedido(carrito, total, calculo, comprobante);
            const puntosClub = sucreClub.acreditar(comprobante);
            const temporal = comprobante && sucreComprobante.temporal(comprobante);
            sucreCupones.quitar();
            pedidoFinalizado = true;
            carrito = [];
            checkout.querySelector('#checkout-success-total').textContent = 'Total simulado: ' + formato.format(total)
                + (guardado === false ? ' · No se pudo guardar el historial.' : '');
            const descuentoAnterior = checkout.querySelector('.checkout-success .order-coupon-detail, #checkout-success .order-coupon-detail');
            if (descuentoAnterior) descuentoAnterior.remove();
            const detalle = detalleCuponPedido({ cupon: calculo.codigo, subtotal: calculo.subtotal, descuento: calculo.descuento, total });
            if (detalle) checkout.querySelector('#checkout-success-total').after(detalle);
            checkout.querySelector('.checkout-club')?.remove();
            if (puntosClub > 0 || puntosClub === null) {
                const clubAviso = document.createElement('div');
                clubAviso.className = 'checkout-club';
                const texto = document.createElement('p');
                texto.textContent = puntosClub === null ? 'No se pudieron guardar los puntos del club.' : '+' + puntosClub + ' puntos Club Sucré';
                const enlace = document.createElement('a');
                enlace.href = 'club.html';
                enlace.className = 'login-button';
                enlace.textContent = 'Ver Club Sucré ↗';
                clubAviso.append(texto,enlace);
                checkout.querySelector('#checkout-success').append(clubAviso);
            }
            checkout.querySelector('.checkout-receipt')?.remove();
            if (comprobante && (guardado === true || temporal)) {
                const enlace = document.createElement('a');
                enlace.className = 'login-button checkout-receipt';
                enlace.href = sucreComprobante.enlace(comprobante.id);
                enlace.textContent = 'Ver comprobante ↗';
                checkout.querySelector('#checkout-success').append(enlace);
            }
            if (guardado === true && !checkout.querySelector('.checkout-track')) {
                const enlace = document.createElement('a');
                enlace.className = 'login-button checkout-track';
                enlace.href = 'perfil.html#pedidos';
                enlace.textContent = 'Ver seguimiento ↗';
                checkout.querySelector('#checkout-success').append(enlace);
            }
            actualizar();
            checkout.querySelector('#checkout-success').focus();
        });
    }
    // API local de repetir pedido: utiliza el mismo carrito, no otro almacenamiento.
    sucreRepetirCarrito = {
        async preparar(id){
            const pedido=sucrePerfil.activo()?sucrePerfil.pedidos().find(p=>p.id===id):null;
            if(!pedido)return null;
            const catalogo=await sucreRepetirPedido.cargar(pedido);
            return sucreRepetirPedido.planificar(pedido,catalogo,carrito);
        },
        async confirmar(id,firma,vigente){
            let pedido=sucrePerfil.activo()?sucrePerfil.pedidos().find(p=>p.id===id):null;
            if(!pedido)return {estado:'invalido'};
            const catalogo=await sucreRepetirPedido.cargar(pedido);
            // Una edición de historial, cierre de sesión o cancelación impide añadir.
            if(!vigente())return {estado:'cancelado'};
            const actual=sucrePerfil.activo()?sucrePerfil.pedidos().find(p=>p.id===id):null;
            if(!actual||JSON.stringify(actual.productos)!==JSON.stringify(pedido.productos))return {estado:'invalido'};
            // Evitar sobrescribir un carrito modificado en otra pestaña durante la consulta.
            let existente;
            try{
                const raw=JSON.parse(localStorage.getItem(clave));
                if(!Array.isArray(raw))return {estado:'error'};
                existente=JSON.stringify(raw)===JSON.stringify(carrito)?carrito:recuperarCarrito();
            }catch{return {estado:'error'};}
            const plan=sucreRepetirPedido.planificar(actual,catalogo,existente);
            if(plan.firma!==firma)return {estado:'cambio',plan};
            if(!plan.cantidad)return {estado:'vacio',plan};
            const siguiente=sucreRepetirPedido.combinar(existente,plan);
            try{localStorage.setItem(clave,JSON.stringify(siguiente));}catch{return {estado:'error'};}
            carrito=siguiente;
            actualizar();
            mostrarAviso('Pedido anterior',totalUnidades(carrito));
            return {estado:'ok',plan};
        }
    };

    // Añadir todos los componentes de una bandeja o ninguno.
    // Los artículos siguen usando las mismas claves y precios del carrito normal.
    sucreBandejaCarrito = {
        async confirmar(seleccion,capacidad){
            if(!sucreBandeja.validar(seleccion,capacidad))return {estado:'invalido'};
            const pedido=sucreBandeja.pedido(seleccion);
            const catalogo=await sucreRepetirPedido.cargar(pedido);
            const existente=recuperarCarrito();
            const plan=sucreRepetirPedido.planificar(pedido,catalogo,existente);
            if(!sucreBandeja.planValido(plan,seleccion,capacidad))return {estado:'cambio'};
            const nuevo=sucreRepetirPedido.combinar(existente,plan);
            try{localStorage.setItem(clave,JSON.stringify(nuevo));}catch{return {estado:'error'};}
            carrito=nuevo;
            pedidoFinalizado=false;
            actualizar();
            mostrarAviso('Bandeja personalizada',totalUnidades(carrito));
            return {estado:'ok'};
        }
    };

    // Actualizar si se modifica el carrito en otra pestaña o al volver atrás.
    window.addEventListener('storage', e => {
        if ((e.key === sucreAdminCatalogo.clave || e.key === null) && (checkout || document.querySelector('.product-grid'))) {
            location.reload();
            return;
        }
        if (e.key === sucreCupones.clave || e.key === sucreRegalos.clave || e.key === sucreClub.clave || e.key === 'sucreDemoSesion') {
            carrito = recuperarCarrito();
            actualizar();
            return;
        }
        if (e.key === clave || e.key === sucreAdminCatalogo.clave || e.key === null) {
            carrito = recuperarCarrito();
            pedidoFinalizado = false;
            actualizar();
        }
    });
    let catalogoAlCargar = JSON.stringify(sucreAdminCatalogo.leer());
    window.addEventListener('pageshow', e => {
        if (e.persisted) {
            if (catalogoAlCargar !== JSON.stringify(sucreAdminCatalogo.leer()) && (checkout || document.querySelector('.product-grid'))) {
                location.reload();
                return;
            }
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
        { clave: 'sorpresas', nombre: 'Cajas sorpresa' },
        { clave: 'temporada', nombre: 'De temporada' },
        { clave: 'ediciones', nombre: 'Ediciones especiales' },
        { clave: 'complementos', nombre: 'Complementos' }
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
        if (!location.hash.startsWith('#producto-') || document.querySelector('.detail-dialog[open]')) return;
        const clave = location.hash.slice('#producto-'.length);
        document.dispatchEvent(new CustomEvent('sucre-mostrar-producto', { detail: clave }));
        const tarjeta = [...document.querySelectorAll('[data-search-key]')]
            .find(el => el.dataset.searchKey === clave);
        if (!tarjeta || !sucreAdminCatalogo.enTemporada(clave)) return;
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
        else sucreCarga.marcar(estado,false,resultados);
    }

    document.addEventListener('sucre-temporada-cambio',()=>{if(dialogo.open)mostrarResultados();});
    function mostrarResultados() {
        // Sinónimos básicos de sabores y colecciones en los tres idiomas.
        // Se consultan los datos originales: nunca se cambia el nombre guardado.
        const sinonimos = {
            vanilla: 'vainilla', vanille: 'vainilla', chocolate: 'chocolate', chocolat: 'chocolate',
            raspberry: 'frambuesa', raspberries: 'frambuesa', framboise: 'frambuesa',
            lemon: 'limon', citron: 'limon', coffee: 'cafe', caramel: 'caramelo',
            pistachio: 'pistacho', pistache: 'pistacho', hazelnut: 'avellan',
            noisette: 'avellan', almond: 'almendra', almonds: 'almendra', amande: 'almendra',
            amandes: 'almendra', apple: 'manzana', pomme: 'manzana', cinnamon: 'canela',
            cannelle: 'canela', bread: 'pan', pain: 'pain', cake: 'pastel', cakes: 'pastel',
            gateau: 'pastel', gateaux: 'pastel', bakery: 'boulangerie', boxes: 'caja',
            box: 'caja', coffret: 'caja', coffrets: 'caja', surprises: 'sorpresa',
            surprise: 'sorpresa', christmas: 'noel', seasonal: 'temporada'
        };
        const palabras = normalizar(consultaActual).split(/\s+/).filter(Boolean);
        resultados.replaceChildren();
        sucreCarga.marcar(estado,cargando,resultados);
        if (!palabras.length) {
            estado.textContent = cargando ? 'Buscando en las colecciones…' : 'Busca por nombre, sabor o colección.';
            return;
        }
        const coincidencias = [...indice.values()].flat().filter(p => {
            if(!sucreAdminCatalogo.enTemporada(p.clave))return false;
            const texto = normalizar(p.nombre + ' ' + p.descripcion + ' ' + p.categoria);
            return palabras.every(palabra => texto.includes(palabra) || (sinonimos[palabra] && texto.includes(sinonimos[palabra])));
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
            const precioEditado = sucreAdminCatalogo.leer()[p.clave]?.precio;
            precio.textContent = sucreAdminCatalogo.precioValido(precioEditado) ? sucreFormatoCLP.format(precioEditado) : p.precio || 'Ver ↗';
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
        'sorpresas.html': 'Cajas sorpresa',
        'temporada.html': 'De temporada',
        'ediciones.html': 'Ediciones especiales',
        'complementos.html': 'Complementos'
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

    // La vista previa se abre dentro del pedido histórico, sin abrir el carrito.
    function bloqueRepetir(p,pedido){
        const bloque=document.createElement('div');bloque.className='repeat-order';
        const abrir=document.createElement('button');abrir.type='button';abrir.className='login-button repeat-trigger';
        abrir.textContent='Volver a pedir ↗';abrir.setAttribute('aria-expanded','false');
        const panel=document.createElement('section');panel.className='repeat-preview';panel.hidden=true;
        const titulo=document.createElement('h3');titulo.textContent='Revisar productos del pedido';
        const nota=document.createElement('p');nota.className='repeat-note';
        nota.textContent='Se usan precios y disponibilidad actuales. No se repiten los descuentos del pedido anterior.';
        const lista=document.createElement('div');lista.className='repeat-items';
        const sumario=document.createElement('div');sumario.className='repeat-summary';sumario.hidden=true;
        const etiqueta=document.createElement('span');etiqueta.textContent='Subtotal a añadir (sin descuentos)';
        const valor=document.createElement('strong');sumario.append(etiqueta,valor);
        const acciones=document.createElement('div');acciones.className='repeat-actions';
        const confirmar=document.createElement('button');confirmar.type='button';confirmar.className='button';confirmar.textContent='Confirmar y añadir al carrito';
        confirmar.disabled=true;
        const cancelar=document.createElement('button');cancelar.type='button';cancelar.className='login-button';cancelar.textContent='Cancelar';
        acciones.append(confirmar,cancelar);
        const mensaje=document.createElement('p');mensaje.className='repeat-status';mensaje.setAttribute('role','status');
        const ver=document.createElement('button');ver.type='button';ver.className='login-button repeat-view-cart';ver.textContent='Ver carrito ↗';ver.hidden=true;
        ver.addEventListener('click',()=>document.querySelector('.cart-button')?.click());
        panel.append(titulo,nota,lista,sumario,acciones,mensaje,ver);bloque.append(abrir,panel);
        let plan=null,revision=0;
        function cantidad(n,pack){return n+(pack>1?(n===1?' bandeja':' bandejas'):(n===1?' unidad':' unidades'));}
        function par(label,dato,clase){
            const fila=document.createElement('div');fila.className='repeat-detail'+(clase?' '+clase:'');
            const k=document.createElement('span');k.textContent=label;
            const v=document.createElement('strong');v.textContent=dato;fila.append(k,v);return fila;
        }
        function mostrar(resultado){
            plan=resultado;lista.replaceChildren();
            for(const f of resultado.filas){
                const fila=document.createElement('article');fila.className='repeat-item'+(f.cantidad?'':' repeat-unavailable');
                const nombre=document.createElement('h4');nombre.textContent=f.nombre;fila.append(nombre);
                if(f.solicitada)fila.append(par('Cantidad anterior',cantidad(f.solicitada,f.pack)));
                if(f.actual&&f.cantidad){
                    fila.append(par('Para añadir',cantidad(f.cantidad,f.pack),'repeat-current'));
                    fila.append(par('Precio actual por presentación',formato.format(f.actual.precio)));
                    if(f.anterior!==null&&f.anterior!==f.actual.precio)fila.append(par('Precio anterior por presentación',formato.format(f.anterior),'repeat-old-price'));
                    if(f.pack>1)fila.append(par('Unidades por bandeja',String(f.pack)));
                    fila.append(par('Subtotal',formato.format(f.actual.precio*f.cantidad),'repeat-current'));
                }
                if(f.motivo){const m=document.createElement('p');m.className='repeat-warning';m.textContent=f.motivo;fila.append(m);}
                lista.append(fila);
            }
            if(!resultado.filas.length){
                const vacio=document.createElement('p');vacio.className='repeat-note';vacio.textContent='No hay productos recuperables en este pedido.';lista.append(vacio);
            }
            sumario.hidden=!resultado.cantidad;valor.textContent=formato.format(resultado.total);
            confirmar.disabled=!resultado.cantidad;
        }
        function cerrar(){
            revision++;plan=null;sucreCarga.marcar(mensaje,false,lista);panel.hidden=true;abrir.disabled=false;abrir.setAttribute('aria-expanded','false');abrir.focus();
        }
        abrir.addEventListener('click',async()=>{
            if(!panel.hidden){cerrar();return;}
            const token=++revision;
            panel.hidden=false;abrir.setAttribute('aria-expanded','true');ver.hidden=true;acciones.hidden=false;
            confirmar.disabled=true;sumario.hidden=true;lista.replaceChildren();
            mensaje.textContent='Consultando el catálogo actual…';
            cancelar.focus({preventScroll:true});
            if(!sucreRepetirCarrito){mensaje.textContent='No se pudo consultar el carrito.';return;}
            sucreCarga.marcar(mensaje,true,lista);
            try{
                const resultado=await sucreRepetirCarrito.preparar(p.id);
                if(token!==revision||!panel.isConnected)return;
                if(!resultado){mensaje.textContent='Este pedido ya no está disponible.';return;}
                mostrar(resultado);
                mensaje.textContent=resultado.cantidad?'Revisa los productos antes de añadirlos.':'No hay productos disponibles para añadir.';
            }catch{
                if(token===revision&&panel.isConnected)mensaje.textContent='No se pudo consultar el carrito.';
            }finally{if(token===revision)sucreCarga.marcar(mensaje,false,lista);}
        });
        cancelar.addEventListener('click',cerrar);
        confirmar.addEventListener('click',async()=>{
            if(!plan?.cantidad||confirmar.disabled)return;
            const token=++revision;confirmar.disabled=true;
            mensaje.textContent='Comprobando precios y disponibilidad…';
            sucreCarga.marcar(mensaje,true,lista);
            const vigente=()=>token===revision&&panel.isConnected&&!panel.hidden&&pedido.open;
            try{
                const r=await sucreRepetirCarrito.confirmar(p.id,plan.firma,vigente);
                if(token!==revision||!panel.isConnected||panel.hidden)return;
                if(r.estado==='ok'){
                    plan=null;acciones.hidden=true;ver.hidden=false;
                    mensaje.textContent='¡Productos añadidos al carrito! Revisa tu selección cuando quieras.';
                    ver.focus({preventScroll:true});
                }else if(r.estado==='cambio'||r.estado==='vacio'){
                    mostrar(r.plan);mensaje.textContent='Los productos o el carrito cambiaron. Revisa la selección actualizada.';
                }else if(r.estado==='cancelado'){
                    confirmar.disabled=!plan?.cantidad;mensaje.textContent='No se añadieron productos.';
                }else{
                    confirmar.disabled=!plan?.cantidad;mensaje.textContent=r.estado==='invalido'?'Este pedido ya no está disponible.':'No se pudo guardar el carrito.';
                }
            }catch{
                if(token===revision&&panel.isConnected){confirmar.disabled=!plan?.cantidad;mensaje.textContent='No se pudo guardar el carrito.';}
            }finally{if(token===revision)sucreCarga.marcar(mensaje,false,lista);}
        });
        return bloque;
    }

    function mostrarPedidos(abrirId = null) {
        const lista = $('#profile-orders');
        const datos = sucrePerfil.pedidos();
        // Mantener desplegados los pedidos cuando cambia su estado.
        const abiertos = new Set([...lista.querySelectorAll('.profile-order[open]')].map(el => el.dataset.pedidoId));
        if (abrirId) abiertos.add(abrirId);
        lista.replaceChildren();
        $('#profile-order-count').textContent = datos.length;
        $('#profile-orders-empty').hidden = datos.length > 0;
        $('#profile-clear-orders').hidden = datos.length === 0;
        datos.forEach(p => {
            const pedido = document.createElement('details');
            pedido.className = 'profile-order';
            pedido.dataset.pedidoId = p.id;
            pedido.open = abiertos.has(p.id);
            const etapas = sucrePerfil.etapasPedido;
            const indiceEstado = etapas.findIndex(etapa => etapa.id === p.estado);
            const cabecera = document.createElement('summary');
            const info = document.createElement('span');
            const titulo = document.createElement('strong');
            titulo.textContent = 'Pedido de prueba';
            const fecha = document.createElement('small');
            const fechaValida = new Date(p.fecha);
            fecha.textContent = Number.isNaN(fechaValida.getTime()) ? 'Fecha no disponible' : fechas.format(fechaValida);
            const estadoPedido = document.createElement('small');
            estadoPedido.className = 'order-state state-' + p.estado;
            estadoPedido.textContent = etapas[indiceEstado]?.nombre || 'Confirmado';
            info.append(titulo, fecha, estadoPedido);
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
            const desgloseCupon = detalleCuponPedido(p);
            // Seguimiento visual con cuatro etapas y fechas registradas localmente.
            const seguimiento = document.createElement('section');
            seguimiento.className = 'order-tracking';
            const tituloSeguimiento = document.createElement('h3');
            tituloSeguimiento.textContent = 'Seguimiento del pedido';
            const referencia = document.createElement('p');
            referencia.className = 'order-reference';
            referencia.textContent = 'Referencia SC-' + p.id.toUpperCase();
            const pasos = document.createElement('ol');
            pasos.className = 'order-timeline';
            etapas.forEach((etapa, indice) => {
                const paso = document.createElement('li');
                const completado = indice < indiceEstado;
                const actual = indice === indiceEstado;
                paso.className = 'order-step' + (completado ? ' is-complete' : actual ? ' is-current' : '');
                if (actual) paso.setAttribute('aria-current', 'step');
                const marca = document.createElement('span');
                marca.className = 'order-step-mark';
                marca.setAttribute('aria-hidden', 'true');
                marca.textContent = completado ? '✓' : String(indice + 1);
                const texto = document.createElement('span');
                const nombre = document.createElement('strong');
                nombre.textContent = etapa.nombre;
                const detalle = document.createElement('small');
                const fechaPaso = p.historialEstados[etapa.id];
                const tieneFecha = Number.isFinite(fechaPaso) && !Number.isNaN(new Date(fechaPaso).getTime());
                detalle.textContent = tieneFecha && indice <= indiceEstado ? fechas.format(new Date(fechaPaso))
                    : indice <= indiceEstado ? etapa.descripcion : 'Pendiente';
                texto.append(nombre, detalle);
                paso.append(marca, texto);
                pasos.append(paso);
            });
            const nota = document.createElement('p');
            nota.className = 'profile-note';
            nota.textContent = 'Estados simulados: no hay preparación, recogida ni envío reales.';
            seguimiento.append(tituloSeguimiento, referencia, pasos, nota);
            if (indiceEstado < etapas.length - 1) {
                const avanzar = document.createElement('button');
                avanzar.type = 'button';
                avanzar.className = 'login-button order-advance';
                avanzar.textContent = 'Simular: ' + etapas[indiceEstado + 1].nombre + ' ↗';
                avanzar.addEventListener('click', () => {
                    const estado = sucrePerfil.avanzarPedido(p.id);
                    if (!estado) {
                        $('#profile-history-status').textContent = 'No se pudo actualizar el estado. Recarga y vuelve a intentarlo.';
                        return;
                    }
                    mostrarPedidos(p.id);
                    const actualizado = [...lista.querySelectorAll('.profile-order')].find(el => el.dataset.pedidoId === p.id);
                    (actualizado?.querySelector('.order-advance') || actualizado?.querySelector('summary'))?.focus();
                    $('#profile-history-status').textContent = 'Estado actualizado: ' + etapas.find(e => e.id === estado).nombre + '.';
                });
                seguimiento.append(avanzar);
            }
            pedido.append(cabecera, contenido);
            if (desgloseCupon) pedido.append(desgloseCupon);
            if (sucreComprobante.validar(p)) {
                const enlace = document.createElement('a');
                enlace.className = 'login-button profile-receipt';
                enlace.href = sucreComprobante.enlace(p.id);
                enlace.textContent = 'Ver comprobante ↗';
                pedido.append(enlace);
            }
            pedido.append(bloqueRepetir(p,pedido),seguimiento);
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
    if (location.hash === '#pedidos' && sucrePerfil.activo()) {
        requestAnimationFrame(() => $('#pedidos').scrollIntoView({ block: 'start' }));
    }
})();


/* ==================================================
   FILTROS Y ORDEN DE LAS COLECCIONES
   ================================================== */
(() => {
    const coleccion = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
    if (coleccion === 'ediciones') {
        document.querySelectorAll('.product-grid .product').forEach((tarjeta, indice) => {
            const clave = tarjeta.dataset.searchKey || sucreCatalogo.claveTarjeta(tarjeta, coleccion, indice);
            const stock = sucreCatalogo.estado(clave);
            tarjeta.dataset.disponibilidad = stock;
            const titulo = tarjeta.querySelector('.product-info h3');
            if (!titulo || tarjeta.querySelector('.stock-label')) return;
            const etiqueta = document.createElement('span');
            etiqueta.className = 'stock-label stock-' + stock;
            etiqueta.textContent = sucreCatalogo.etiquetas[stock];
            titulo.before(etiqueta);
        });
        // No ordenar todas juntas: se conservarán los tres grupos de celebración.
        return;
    }
    if (!['pasteles', 'cupcakes', 'eclairs', 'boulangerie', 'sorpresas', 'temporada'].includes(coleccion)) return;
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
        return { tarjeta, indice, clave, stock, nombre, precio, enTemporada:sucreAdminCatalogo.enTemporada(clave) };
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
    const totalTemporada=tarjetas.filter(p=>p.enTemporada).length;
    if(!totalTemporada){
        vacio.querySelector('h2').textContent='No hay creaciones disponibles en estas fechas.';
        vacio.querySelector('p').textContent='Vuelve a consultar la colección más adelante.';
        vacio.querySelector('button').hidden=true;
    }
    vacio.querySelector('button').addEventListener('click', () => {
        restablecer();
        filtro.focus();
    });

    function aplicar() {
        const ordenadas = [...tarjetas].sort((a, b) => sucreCatalogo.comparar(a, b, orden.value));
        let mostradas = 0;
        for (const producto of ordenadas) {
            const visible = producto.enTemporada && (filtro.value === 'todos' || producto.stock === filtro.value);
            producto.tarjeta.hidden = !visible;
            if (visible) mostradas++;
            // Mover el nodo original conserva el carrito, favoritos y selector de bandejas.
            lista.append(producto.tarjeta);
        }
        contador.textContent = mostradas + ' de ' + totalTemporada + ' productos';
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

    // IMÁGENES: prioridad de portada y carga diferida selectiva.
    // Conservamos src, srcset, alt, recortes y todas las preferencias explícitas.
    function prepararImagen(img, diferir=false, principal=false) {
        if (!img) return;
        if (!img.hasAttribute('decoding')) img.setAttribute('decoding','async');
        if (!img.hasAttribute('loading') && diferir) img.setAttribute('loading','lazy');
        if (principal && !img.hasAttribute('fetchpriority') && img.getAttribute('loading')!=='lazy') {
            img.setAttribute('fetchpriority','high');
        }
    }
    // Priorizar solo la foto principal del inicio, no todas las imágenes.
    const portada=document.querySelector('.hero .hero-photo img');
    prepararImagen(portada,false,true);
    const imagenes=[...document.querySelectorAll('.product-grid .product-visual img')];
    imagenes.forEach((img,i)=>prepararImagen(img,i>=3));
    document.querySelectorAll('footer img, .recipe-photo img, .founder-grid img, .proof-photo img')
        .forEach(img=>prepararImagen(img,true));
    // Los logos de navegación y otras fotos visibles no se retrasan.
    document.querySelectorAll('header .logo img').forEach(img=>prepararImagen(img));
    document.querySelectorAll('.philosophy-photo img, .magazine-picture img').forEach(img=>prepararImagen(img));

    // Aviso accesible cuando el foco se mueve a una sección animada.
    document.addEventListener('focusin', e => {
        if (!(e.target instanceof Element)) return;
        e.target.closest('.reveal')?.classList.add('visible');
    });
})();

/* ==================================================
   VISTOS RECIENTEMENTE
   Historial local, sin perfil, sin datos personales y sin duplicados.
   ================================================== */
const sucreVistos = (() => {
    const clave = 'sucreCherryVistos';
    const limite = 4;
    let memoria = [];
    let soloMemoria = false;
    // Las fotos se conservan tal como están en las tarjetas, solo rutas de img/.
    function fotoSegura(valor) {
        if (typeof valor !== 'string' || valor.length > 300) return '';
        try {
            const ruta = decodeURIComponent(valor);
            if (!/^img\/[^?#\\]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i.test(ruta) ||
                ruta.split('/').some(segmento => segmento === '..' || segmento === '.')) return '';
            return valor;
        } catch { return ''; }
    }
    function validar(p) {
        if (!p || !Object.hasOwn(products, p.id)) return null;
        return { id: p.id, nombre: typeof p.nombre === 'string' && p.nombre.trim()
            ? p.nombre.trim().slice(0, 100) : products[p.id], imagen: fotoSegura(p.imagen) };
    }
    function leer() {
        if (soloMemoria) return memoria;
        try {
            const datos = JSON.parse(localStorage.getItem(clave));
            if (!Array.isArray(datos)) return [];
            const vistos = new Set();
            return datos.map(validar).filter(p => {
                if (!p || vistos.has(p.id)) return false;
                vistos.add(p.id);
                return true;
            }).slice(0, limite);
        } catch { return memoria; }
    }
    function registrar(producto) {
        const actual = validar(producto);
        if (!actual) return;
        memoria = [actual, ...leer().filter(p => p.id !== actual.id)].slice(0, limite);
        try { localStorage.setItem(clave, JSON.stringify(memoria)); soloMemoria = false; } catch { soloMemoria = true; }
        document.dispatchEvent(new CustomEvent('sucre-vistos-actualizados'));
    }
    function limpiar() {
        memoria = [];
        try { localStorage.removeItem(clave); soloMemoria = false; return true; } catch { return false; }
    }
    // Mantener el historial sincronizado cuando se borra desde otra pestaña.
    window.addEventListener('storage', e => {
        if (e.key === clave || e.key === null) {
            memoria = [];
            soloMemoria = false;
            document.dispatchEvent(new CustomEvent('sucre-vistos-actualizados'));
        }
    });
    return { leer, registrar, limpiar };
})();

/* ==================================================
   FICHA DE PRODUCTO: vista detallada de las colecciones
   ================================================== */
(() => {
    const ruta = location.pathname.split('/').pop();
    const categorias = {
        'pasteles.html': 'Pasteles',
        'cupcakes.html': 'Cupcakes',
        'eclairs.html': 'Éclairs',
        'boulangerie.html': 'Boulangerie',
        'sorpresas.html': 'La Boîte Surprise',
        'temporada.html': 'De temporada',
        'ediciones.html': 'Ediciones especiales'
    };
    if (!categorias[ruta]) return;
    const tarjetas = [...document.querySelectorAll('.product-grid .product')];
    if (!tarjetas.length) return;

    // Una sola ventana compartida por todos los productos de la página.
    const ventana = document.createElement('dialog');
    ventana.className = 'detail-dialog';
    ventana.id = 'detail-dialog';
    ventana.setAttribute('aria-labelledby', 'detail-title');
    ventana.innerHTML = `
        <button type="button" class="detail-close" aria-label="Cerrar ficha del producto">×</button>
        <button type="button" class="detail-back" hidden>← Producto anterior</button>
        <div class="detail-layout">
            <figure class="detail-visual">
                <img class="detail-image" alt="" decoding="async" hidden>
                <p class="detail-no-image">Imagen pendiente</p>
            </figure>
            <section class="detail-info">
                <span class="eyebrow detail-category"></span>
                <h2 id="detail-title"></h2>
                <span class="detail-availability stock-label"></span>
                <p class="detail-description"></p>
                <div class="detail-price-row">
                    <del class="detail-original" hidden></del>
                    <strong class="detail-price"></strong>
                </div>
                <p class="detail-pack" hidden></p>
                <div class="detail-quantity" role="group" aria-label="Cantidad" hidden>
                    <span class="detail-quantity-label"></span>
                    <div class="detail-stepper">
                        <button type="button" class="detail-less" aria-label="Disminuir cantidad">−</button>
                        <output class="detail-count" aria-live="polite">1</output>
                        <button type="button" class="detail-more" aria-label="Aumentar cantidad">+</button>
                    </div>
                </div>
                <p class="detail-selection" hidden></p>
                <div class="detail-actions">
                    <button type="button" class="button detail-add">Añadir al carrito</button>
                    <button type="button" class="login-button detail-favorite" aria-pressed="false">♡ Guardar</button>
                </div>
                <p class="detail-status" role="status" aria-live="polite"></p>
                <div class="detail-ingredients">
                    <h3>Ingredientes y alérgenos</h3>
                    <p class="detail-ingredient-text"></p>
                    <p class="detail-allergen-text"></p>
                    <a class="detail-contact" href="contacto.html">Consultar información ↗</a>
                </div>
            </section>
        </div>
        <section class="detail-related" aria-labelledby="detail-related-title" hidden>
            <h3 id="detail-related-title">También te puede interesar</h3>
            <div class="detail-related-grid"></div>
        </section>`;
    document.body.append(ventana);
    const $ = selector => ventana.querySelector(selector);
    const imagen = $('.detail-image');
    const sinImagen = $('.detail-no-image');
    const cerrar = $('.detail-close');
    const añadir = $('.detail-add');
    const favorito = $('.detail-favorite');
    const mensaje = $('.detail-status');
    const formato = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
    let tarjetaActual = null;
    let origen = null;
    let overflow = '';
    let temporizador;
    let fotoCargada = 0;
    const anteriores = [];

    // Comparar sabores y palabras relevantes dentro de la misma colección.
    const palabrasComunes = new Set(['con', 'una', 'uno', 'para', 'del', 'las', 'los', 'por', 'sus', 'que',
        'muy', 'como', 'entre', 'cada', 'este', 'esta', 'suave', 'dulce', 'postre', 'pastel', 'cupcake',
        'eclair', 'croissant', 'surprise', 'caja', 'seleccion', 'francesa', 'clasico', 'producto']);
    function palabras(texto) {
        return new Set(String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase().split(/[^a-z0-9]+/)
            .filter(p => p.length >= 3 && !palabrasComunes.has(p)));
    }
    function textoCatalogo(el) {
        return (el?.dataset.sucreOriginalTexto ?? el?.textContent ?? '').trim();
    }
    function datosProducto(tarjeta) {
        return {
            tarjeta,
            nombre: textoCatalogo(tarjeta.querySelector('h3')),
            descripcion: textoCatalogo(tarjeta.querySelector('.product-info p:not(.price)')),
            precio: tarjeta.querySelector('.price')?.textContent.trim() || '',
            clave: tarjeta.dataset.searchKey
        };
    }
    function puntuacion(origen, candidato) {
        const nombre = palabras(origen.nombre);
        const descripcion = palabras(origen.descripcion);
        const palabrasNombre = palabras(candidato.nombre);
        const palabrasDescripcion = palabras(candidato.descripcion);
        let puntos = 0;
        for (const palabra of palabrasNombre) {
            if (nombre.has(palabra)) puntos += 4;
            if (descripcion.has(palabra)) puntos += 2;
        }
        for (const palabra of palabrasDescripcion) {
            if (nombre.has(palabra)) puntos += 2;
            if (descripcion.has(palabra)) puntos += 1;
        }
        return puntos;
    }
    function recomendaciones(tarjeta) {
        const origen = datosProducto(tarjeta);
        return tarjetas
            .filter(t => t !== tarjeta)
            .map(datosProducto)
            .filter(p => p.nombre && sucreCatalogo.estado(p.clave) === 'disponible')
            .map((p, i) => ({ ...p, puntuacion: puntuacion(origen, p), indice: i }))
            .sort((a, b) => b.puntuacion - a.puntuacion || a.indice - b.indice)
            .slice(0, 3);
    }
    function mostrarRelacionados(tarjeta) {
        const seccion = $('.detail-related');
        const lista = $('.detail-related-grid');
        lista.replaceChildren();
        const productos = recomendaciones(tarjeta);
        seccion.hidden = !productos.length;
        for (const p of productos) {
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'detail-related-card';
            boton.setAttribute('aria-label', 'Ver detalles de ' + p.nombre);
            const foto = p.tarjeta.querySelector('.product-visual img');
            const src = foto?.getAttribute('src');
            if (src) {
                const img = document.createElement('img');
                img.alt = '';
                img.loading = 'lazy';
                img.decoding = 'async';
                img.addEventListener('error', () => img.hidden = true, { once: true });
                img.src = foto.currentSrc || foto.src;
                boton.append(img);
            }
            const datos = document.createElement('span');
            datos.className = 'detail-related-text';
            const nombre = document.createElement('strong');
            nombre.textContent = p.nombre;
            datos.append(nombre);
            if (p.precio) {
                const precio = document.createElement('small');
                precio.textContent = p.precio;
                datos.append(precio);
            }
            boton.append(datos);
            boton.addEventListener('click', () => abrir(p.tarjeta));
            lista.append(boton);
        }
    }

    function actualizarCantidad() {
        if (!tarjetaActual) return;
        const selector = tarjetaActual.querySelector('.bakery-quantity');
        const menos = selector?.querySelector('[data-step="-1"]');
        const mas = selector?.querySelector('[data-step="1"]');
        const valor = selector?.querySelector('.bakery-count');
        const mostrar = !!(menos && mas && valor);
        $('.detail-quantity').hidden = !mostrar;
        $('.detail-selection').hidden = !mostrar;
        if (!mostrar) return;
        const cantidad = Number(valor.textContent) || 1;
        const pack = Number(tarjetaActual.dataset.unidadesBandeja || 1);
        const precio = sucreCatalogo.precio(tarjetaActual.querySelector('.price')?.textContent);
        $('.detail-quantity-label').textContent = pack > 1 ? 'Bandejas' : 'Cajas';
        $('.detail-count').textContent = cantidad;
        $('.detail-less').disabled = menos.disabled;
        $('.detail-more').disabled = mas.disabled;
        $('.detail-selection').textContent = (pack > 1
            ? cantidad * pack + ' unidades'
            : cantidad + (cantidad === 1 ? ' caja' : ' cajas'))
            + (precio !== null ? ' · ' + formato.format(cantidad * precio) : '');
    }

    function actualizarFavorito() {
        const boton = tarjetaActual?.querySelector('.favorite-toggle');
        favorito.hidden = !boton;
        if (!boton) return;
        const guardado = boton.getAttribute('aria-pressed') === 'true';
        favorito.setAttribute('aria-pressed', String(guardado));
        favorito.textContent = guardado ? '♥ Guardado' : '♡ Guardar';
        favorito.setAttribute('aria-label', guardado ? 'Quitar de favoritos' : 'Guardar en favoritos');
    }
    function cambiarCantidad(paso) {
        tarjetaActual?.querySelector('.bakery-quantity [data-step="' + paso + '"]')?.click();
        actualizarCantidad();
    }

    // Mostrar la fotografía existente sin cambiar la imagen de la tarjeta.
    function mostrarImagen(original, nombre) {
        const token = ++fotoCargada;
        imagen.hidden = true;
        sinImagen.hidden = false;
        sinImagen.textContent = 'Imagen pendiente';
        sucreCarga.marcar(sinImagen,false);
        imagen.removeAttribute('src');
        if (!original?.getAttribute('src')) return;
        const url = original.currentSrc || original.src;
        if (!url) return;
        const prueba = new Image();
        let terminado=false;
        const reloj=setTimeout(()=>finalizar(false),10000);
        function finalizar(ok) {
            if(terminado)return;
            terminado=true;clearTimeout(reloj);
            if (token !== fotoCargada || !ventana.open) return;
            sucreCarga.marcar(sinImagen,false);
            if(ok){
                imagen.src = url;
                imagen.alt = original.alt || nombre;
                imagen.hidden = false;
                sinImagen.hidden = true;
            }else sinImagen.textContent = 'Imagen no disponible';
        }
        prueba.onload = () => finalizar(true);
        prueba.onerror = () => finalizar(false);
        sinImagen.textContent = 'Cargando imagen…';
        sucreCarga.marcar(sinImagen,true);
        prueba.src = url;
    }

    function abrir(tarjeta, botonDetalle, guardarAnterior = true) {
        const abierta = ventana.open;
        if (abierta && tarjetaActual === tarjeta) return;
        clearTimeout(temporizador);
        if (abierta) {
            if (guardarAnterior && tarjetaActual) {
                anteriores.push(tarjetaActual);
                if (anteriores.length > 15) anteriores.shift();
            }
        } else {
            anteriores.length = 0;
            origen = botonDetalle;
            overflow = document.body.style.overflow;
        }
        tarjetaActual = tarjeta;
        $('.detail-back').hidden = anteriores.length === 0;
        const nombre = textoCatalogo(tarjeta.querySelector('h3')) || 'Producto';
        const descripcion = textoCatalogo(tarjeta.querySelector('.product-info p:not(.price)'));
        const precio = tarjeta.querySelector('.price')?.textContent.trim();
        const anterior = tarjeta.querySelector('.surprise-prices del:not([hidden])')?.textContent.trim();
        const pack = Number(tarjeta.dataset.unidadesBandeja || 1);
        const stock = sucreCatalogo.estado(tarjeta.dataset.searchKey);
        const añadirOriginal = tarjeta.querySelector('.add-to-cart');
        $('.detail-category').textContent = categorias[ruta];
        $('#detail-title').textContent = nombre;
        $('.detail-description').textContent = descripcion;
        const etiqueta = $('.detail-availability');
        etiqueta.className = 'detail-availability stock-label stock-' + stock;
        etiqueta.textContent = sucreCatalogo.etiquetas[stock];
        $('.detail-price').textContent = precio || 'Consultar precio';
        $('.detail-original').textContent = anterior || '';
        $('.detail-original').hidden = !anterior;
        $('.detail-pack').hidden = pack <= 1;
        $('.detail-pack').textContent = pack > 1 ? 'Precio por bandeja de ' + pack + ' unidades.' : '';
        // Solo se muestran ingredientes si fueron proporcionados en el HTML.
        $('.detail-ingredient-text').textContent = tarjeta.dataset.ingredientes
            ? 'Ingredientes: ' + tarjeta.dataset.ingredientes
            : 'Ingredientes: información por confirmar.';
        $('.detail-allergen-text').textContent = tarjeta.dataset.alergenos
            ? 'Alérgenos declarados: ' + tarjeta.dataset.alergenos
            : 'Alérgenos: consulta antes de comprar. La ausencia de información no significa ausencia de alérgenos.';
        const consulta = tarjeta.querySelector('a[href*="producto="]');
        $('.detail-contact').href = consulta?.getAttribute('href') || 'contacto.html';

        mensaje.textContent = '';
        añadir.textContent = stock !== 'disponible' ? sucreCatalogo.etiquetas[stock] : 'Añadir al carrito';
        añadir.disabled = !añadirOriginal || añadirOriginal.disabled || stock !== 'disponible';
        actualizarCantidad();
        actualizarFavorito();
        mostrarRelacionados(tarjeta);
        if (!abierta) {
            ventana.showModal();
            document.body.style.overflow = 'hidden';
        }
        const foto = tarjeta.querySelector('.product-visual img');
        mostrarImagen(foto, nombre);
        sucreVistos.registrar({
            id: tarjeta.dataset.searchKey,
            nombre,
            imagen: foto?.getAttribute('src') || ''
        });
        ventana.scrollTop = 0;
        cerrar.focus({ preventScroll: true });
    }

    // Reutilizar el botón ya implementado: el carrito mantiene todas sus reglas.
    añadir.addEventListener('click', () => {
        const original = tarjetaActual?.querySelector('.add-to-cart');
        if (!original || original.disabled) return;
        const contador = document.querySelector('.cart-count');
        const antes = Number(contador?.textContent || 0);
        original.click();
        const despues = Number(contador?.textContent || 0);
        clearTimeout(temporizador);
        if (despues > antes) {
            añadir.textContent = '✓ Añadido';
            mensaje.textContent = (despues - antes) + (despues - antes === 1 ? ' unidad añadida' : ' unidades añadidas') + ' al carrito.';
            temporizador = setTimeout(() => añadir.textContent = 'Añadir al carrito', 1100);
        } else {
            mensaje.textContent = 'No se pudo añadir más. Comprueba el límite de cantidad.';
        }
    });
    $('.detail-less').addEventListener('click', () => cambiarCantidad(-1));
    $('.detail-more').addEventListener('click', () => cambiarCantidad(1));
    favorito.addEventListener('click', () => {
        const original = tarjetaActual?.querySelector('.favorite-toggle');
        if (!original) return;
        const antes = original.getAttribute('aria-pressed');
        original.click();
        actualizarFavorito();
        const despues = original.getAttribute('aria-pressed');
        mensaje.textContent = antes === despues ? 'No se pudo actualizar el favorito.'
            : (despues === 'true' ? 'Guardado en favoritos.' : 'Eliminado de favoritos.');
    });
    $('.detail-back').addEventListener('click', () => {
        const previa = anteriores.pop();
        if (previa) abrir(previa, null, false);
    });
    cerrar.addEventListener('click', () => ventana.close());
    ventana.addEventListener('close', () => {
        clearTimeout(temporizador);
        anteriores.length = 0;
        fotoCargada++;
        sucreCarga.marcar(sinImagen,false);
        document.body.style.overflow = overflow;
        origen?.focus({ preventScroll: true });
        tarjetaActual = null;
    });
    ventana.addEventListener('click', e => {
        if (e.target !== ventana) return;
        const r = ventana.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) ventana.close();
    });

    // Un enlace visual y accesible en cada tarjeta, incluso sin fotografía.
    // El clic sobre la foto también abre la ficha; Añadir y Favoritos siguen separados.
    tarjetas.forEach(tarjeta => {
        const info = tarjeta.querySelector('.product-info');
        const nombre = tarjeta.querySelector('h3')?.textContent.trim();
        if (!info || !nombre || info.querySelector('.detail-trigger')) return;
        const boton = document.createElement('button');
        boton.className = 'detail-trigger';
        boton.type = 'button';
        boton.textContent = 'Ver detalles ↗';
        boton.setAttribute('aria-label', 'Ver detalles de ' + nombre);
        boton.setAttribute('aria-haspopup', 'dialog');
        boton.setAttribute('aria-controls', 'detail-dialog');
        boton.addEventListener('click', () => abrir(tarjeta, boton));
        let precio = info.querySelector('.price');
        while (precio && precio.parentElement !== info) precio = precio.parentElement;
        if (precio) info.insertBefore(boton, precio);
        else info.append(boton);
        const foto = tarjeta.querySelector('.product-visual img');
        if (foto) {
            foto.classList.add('detail-photo-trigger');
            foto.addEventListener('click', () => abrir(tarjeta, boton));
        }
    });

    // Los enlaces de Vistos recientemente abren la ficha correspondiente.
    const detalleSolicitado = new URLSearchParams(location.search).get('detalle');
    const destino = tarjetas.find(t => t.dataset.searchKey === detalleSolicitado);
    if (destino) {
        requestAnimationFrame(() => {
            if (ventana.open) return;
            destino.classList.add('visible');
            abrir(destino, destino.querySelector('.detail-trigger'));
            // No reabrir automáticamente el diálogo al recargar la página.
            try {
                const url = new URL(location.href);
                url.searchParams.delete('detalle');
                history.replaceState(history.state, '', url.href);
            } catch {}
        });
    }

})();


/* ==================================================
   ACCESO A PREGUNTAS FRECUENTES
   ================================================== */
(() => {
    // Incorporar el enlace sin modificar manualmente los pies de página.
    document.querySelectorAll('.footer-grid > div').forEach(grupo => {
        if (grupo.querySelector('h3')?.textContent.trim() !== 'La maison') return;
        if (grupo.querySelector('a[href="preguntas.html"]')) return;
        const enlace = document.createElement('a');
        enlace.href = 'preguntas.html';
        enlace.textContent = 'Preguntas frecuentes';
        grupo.append(enlace);
    });

    // Un acceso adicional en Contacto, sin cambiar el formulario ni el mapa.
    if (location.pathname.split('/').pop() === 'contacto.html') {
        const main = document.querySelector('main');
        if (!main || main.querySelector('.faq-contact-access')) return;
        const enlace = document.createElement('div');
        enlace.className = 'faq-contact-access';
        enlace.innerHTML = '<p>¿Tienes alguna duda sobre nuestros productos o pedidos?</p><a class="login-button" href="preguntas.html">Consultar preguntas frecuentes ↗</a>';
        main.after(enlace);
    }
})();


/* ==================================================
   COLECCIÓN DE TEMPORADA: acceso desde Inicio
   ================================================== */
(() => {
    const pagina = location.pathname.split('/').pop() || 'index.html';
    if (pagina !== 'index.html') return;
    const coleccion = document.querySelector('#coleccion');
    if (!coleccion || document.querySelector('.season-promo')) return;
    const promo = document.createElement('section');
    promo.className = 'season-promo';
    promo.setAttribute('aria-labelledby', 'season-promo-title');
    promo.innerHTML = `
        <div>
            <span class="eyebrow">COLLECTION DE NOËL</span>
            <h2 id="season-promo-title">Una Navidad muy Sucrée.</h2>
            <p>Descubre nuestras creaciones de edición navideña.</p>
        </div>
        <a class="button" href="temporada.html">Explorar temporada ↗</a>`;
    coleccion.after(promo);
})();


/* ==================================================
   INFORMES CSV DE INVENTARIO — solo lectura, datos simulados
   Separador punto y coma, UTF-8 con BOM y finales CRLF.
   ================================================== */
const sucreCSV = (() => {
    function celda(valor) {
        if (valor===null||valor===undefined)return '';
        if (typeof valor==='number')return Number.isFinite(valor)?String(valor):'';
        let texto=String(valor);
        // Los nombres proceden del HTML del catálogo: neutralizar texto que
        // un programa de hojas de cálculo pudiera interpretar como fórmula.
        if (/^[\s\uFEFF]*[=+\-@＝＋－＠]/u.test(texto)||/^[\t\r\n]/.test(texto))texto="'"+texto;
        return '"'+texto.replace(/"/g,'""')+'"';
    }
    function construir(columnas,filas) {
        return '\uFEFF'+[columnas,...filas].map(fila=>fila.map(celda).join(';')).join('\r\n')+'\r\n';
    }
    function descargar(nombre,columnas,filas) {
        if(!filas.length)return false;
        const blob=new Blob([construir(columnas,filas)],{type:'text/csv;charset=utf-8'});
        const url=URL.createObjectURL(blob);
        const a=document.createElement('a');
        const ahora=new Date();
        const fecha=[ahora.getFullYear(),String(ahora.getMonth()+1).padStart(2,'0'),String(ahora.getDate()).padStart(2,'0')].join('-');
        a.href=url;a.download='sucre-cherry-'+nombre+'-'+fecha+'.csv';
        try{document.body.append(a);a.click();}
        finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
        return true;
    }
    function inventario(productos,cambios,colecciones,estado) {
        return productos.map(p=>{
            const fila=cambios[p.id]||{};
            const n=sucreAdminCatalogo.cantidadValida(fila.cantidad)?fila.cantidad:null;
            const variante=p.categoria==='sorpresas'?'Caja':p.pack>1?'Bandeja':'Unidad';
            const precioGuardado=sucreAdminCatalogo.precioValido(fila.precio);
            return [p.id,colecciones[p.categoria]||p.categoria,p.nombre,variante,
                variante==='Caja'?null:p.pack,
                precioGuardado?fila.precio:p.precio,
                precioGuardado?'Configuración guardada':p.precioVerificado?'HTML del catálogo':'Referencia de demostración',
                sucreCatalogo.etiquetas[estado(p.id)]||'Disponible',
                n,n===null?'Sin límite':'Controlado',
                n===null?'':n===0?'Sin existencias':n<=3?'Existencias bajas':'Normal',
                fila.desde||'',fila.hasta||'',({none:'Sin fechas',upcoming:'Próximamente',active:'Temporada activa',ended:'Temporada finalizada'})[sucreAdminCatalogo.estadoTemporada(fila)]];
        });
    }
    function movimientos(filas,nombres,categorias) {
        return filas.map(m=>{
            const cat=m.producto.split('-')[0];
            return [new Date(m.fecha).toISOString(), m.producto,categorias[cat]||cat,products[m.producto],
                nombres[m.tipo]||m.tipo,
                cat==='boulangerie'?'Bandeja':cat==='sorpresas'?'Caja':'Unidad',
                m.antes===null?'Sin límite':m.antes,
                m.despues===null?'Sin límite':m.despues,
                m.antes!==null&&m.despues!==null?m.despues-m.antes:null,
                m.referencia?'SC-'+m.referencia.toUpperCase():''];
        });
    }
    // Control compartido para exportar todos los registros o los filtros actuales.
    function control(filtros,textoBoton,exportar) {
        const barra=document.createElement('div');
        barra.className='admin-csv-actions';
        const opciones=document.createElement('div');
        opciones.className='admin-csv-controls';
        const boton=document.createElement('button');
        boton.type='button';boton.className='login-button';boton.textContent=textoBoton;
        const etiqueta=document.createElement('label');etiqueta.className='admin-csv-filtered';
        const check=document.createElement('input');check.type='checkbox';check.checked=true;
        const span=document.createElement('span');span.textContent='Solo resultados filtrados';
        etiqueta.append(check,span);
        opciones.append(boton,etiqueta);
        const nota=document.createElement('p');nota.className='admin-csv-note';
        nota.textContent='Archivo CSV en español, separado por punto y coma. Solo incluye datos guardados o de referencia.';
        const estado=document.createElement('p');estado.className='admin-csv-status';estado.setAttribute('role','status');
        barra.append(opciones,nota,estado);
        filtros.after(barra);
        boton.addEventListener('click',()=>{
            try{
                estado.textContent=exportar(check.checked)?'Informe preparado para descargar.':'No hay registros para exportar.';
            }catch{estado.textContent='No se pudo preparar el informe CSV.';}
        });
        return boton;
    }
    const columnasInventario=['ID del producto','Colección','Producto','Presentación','Unidades por presentación','Precio unitario de venta (CLP)','Fuente del precio','Disponibilidad','Existencias','Control de inventario','Alerta','Disponible desde','Disponible hasta (inclusive)','Temporada'];
    const columnasMovimientos=['Fecha y hora (UTC)','ID del producto','Colección','Producto','Tipo de movimiento','Presentación','Antes','Después','Variación','Referencia de pedido'];
    return {celda,construir,descargar,inventario,movimientos,control,columnasInventario,columnasMovimientos};
})();

/* ==================================================
   PANEL DE ADMINISTRACIÓN ACADÉMICO
   Abierto para demostraciones. No autentica administradores reales.
   ================================================== */
(() => {
    const admin = document.querySelector('#admin-demo');
    // Acceso discreto desde cualquier menú de cuenta.
    const cuenta = document.querySelector('.account-dropdown');
    if (cuenta && !cuenta.querySelector('a[href="admin.html"]')) {
        const enlace = document.createElement('a');
        enlace.href = 'admin.html';
        enlace.className = 'admin-entry';
        enlace.textContent = 'Administración (demo)';
        cuenta.insertBefore(enlace, cuenta.lastElementChild);
    }
    if (!admin) return;
    const $ = id => admin.querySelector('#' + id);
    const colecciones = {
        pasteles: 'Pasteles', cupcakes: 'Cupcakes', eclairs: 'Éclairs',
        boulangerie: 'Boulangerie', sorpresas: 'Cajas sorpresa', temporada: 'De temporada', ediciones: 'Ediciones especiales', complementos: 'Complementos'
    };
    const selectorEdiciones = $('admin-category');
    const filtrosAdmin = admin.querySelector('.admin-filters');
    const filtroInventario = document.createElement('label');
    filtroInventario.innerHTML = '<span>Existencias</span><select id="admin-inventory-filter"><option value="all">Todas las existencias</option><option value="low">Existencias bajas</option><option value="zero">Sin existencias</option><option value="tracked">Inventario controlado</option></select>';
    filtrosAdmin?.append(filtroInventario);
    const resumenInventario = document.createElement('div');
    resumenInventario.className = 'admin-inventory-summary';
    resumenInventario.innerHTML = '<p>Deja el campo vacío para no limitar existencias. Las cantidades se cuentan por presentación de venta y se descuentan al confirmar un pedido simulado.</p><div><span>Existencias bajas: <strong data-low>0</strong></span><span>Sin existencias: <strong data-zero>0</strong></span></div>';
    filtrosAdmin?.before(resumenInventario);
    const filtroCantidad = filtroInventario.querySelector('select');
    const notaReset = admin.querySelector('#admin-reset-box p');
    if(notaReset) notaReset.textContent = '¿Restaurar precios, disponibilidad, fechas e inventario sin límites? Los pedidos y los historiales se conservan.';
    if (selectorEdiciones && !selectorEdiciones.querySelector('option[value="ediciones"]')) {
        const opcion = document.createElement('option');
        opcion.value = 'ediciones';
        opcion.textContent = 'Ediciones especiales';
        selectorEdiciones.append(opcion);
    }
    if (selectorEdiciones && !selectorEdiciones.querySelector('option[value="complementos"]')) {
        const opcion = document.createElement('option');
        opcion.value = 'complementos';
        opcion.textContent = 'Complementos';
        selectorEdiciones.append(opcion);
    }
    // Valores de referencia si se abren los archivos sin servidor local.
    const precios = {
        pasteles: [5490,4990,3290,4990,4490,5990],
        cupcakes: [2490,2790,2990,2890,2990,2990],
        eclairs: [3490,3290,3490,3990,3690,3790],
        boulangerie: [7450,11450,11940,7160,11880,10470],
        sorpresas: [4990,8490,12490], temporada: [6490,4490,1890],
        ediciones: [6490,4490,3990,5290,3190,5490,6490,3290,4790],
        complementos: [790,1490,1990]
    };
    const packs = [5,5,6,4,12,3];
    const catalogo = Object.entries(products).map(([id, nombre]) => {
        const [categoria, n] = id.split('-');
        return { id, nombre, categoria, precio: precios[categoria][Number(n)-1],
            pack: categoria === 'boulangerie' ? packs[Number(n)-1] : 1 };
    });
    const formato = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
    const fechas = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' });
    const normalizar = texto => String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    // Leer los valores actuales de cada HTML, sin cambiar imágenes ni archivos.
    async function leerCatalogos() {
        await Promise.all(Object.keys(colecciones).map(async categoria => {
            try {
                const r = await fetch(categoria + '.html', { signal: AbortSignal.timeout(4500) });
                if (!r.ok) return;
                const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
                doc.querySelectorAll('.product-grid .product').forEach((tarjeta, i) => {
                    const id = sucreCatalogo.claveTarjeta(tarjeta, categoria, i);
                    const producto = catalogo.find(p => p.id === id);
                    if (!producto) return;
                    const nombre = tarjeta.querySelector('h3')?.textContent.trim();
                    const precio = sucreCatalogo.precio(tarjeta.querySelector('.price')?.textContent);
                    if (nombre) producto.nombre = nombre;
                    if (precio !== null) { producto.precio = precio; producto.precioVerificado=true; }
                    const pack = Number(tarjeta.dataset.unidadesBandeja || 1);
                    if (Number.isInteger(pack) && pack > 0 && pack <= 100) producto.pack = pack;
                });
            } catch {}
        }));
    }

    function actualizarResumen() {
        $('admin-product-count').textContent = catalogo.length;
        $('admin-stock-count').textContent = catalogo.filter(p => sucreCatalogo.estado(p.id) === 'disponible').length;
        $('admin-order-count').textContent = sucrePerfil.pedidos().length;
        const datos=sucreAdminCatalogo.leer();
        resumenInventario.querySelector('[data-low]').textContent = catalogo.filter(p=>datos[p.id]?.cantidad>0 && datos[p.id].cantidad<=3).length;
        resumenInventario.querySelector('[data-zero]').textContent = catalogo.filter(p=>datos[p.id]?.cantidad===0).length;
    }
    function cumpleFiltros(producto) {
        const filtro = $('admin-category').value;
        const consulta = normalizar($('admin-search').value).trim();
        const existencia = sucreAdminCatalogo.existencia(producto.id);
        const f = filtroCantidad.value;
        const cumple = f==='all'||(f==='low'&&existencia>0&&existencia<=3)||(f==='zero'&&existencia===0)||(f==='tracked'&&Number.isFinite(existencia));
        return (filtro==='todos'||producto.categoria===filtro)&&normalizar(producto.nombre).includes(consulta)&&cumple;
    }
    function filtrar() {
        let visibles = 0;
        $('admin-products').querySelectorAll('form').forEach(fila => {
            const producto = catalogo.find(p => p.id === fila.dataset.producto);
            fila.hidden = !cumpleFiltros(producto);
            if (!fila.hidden) visibles++;
        });
        $('admin-catalog-status').textContent = visibles ? '' : 'No hay productos con este filtro.';
    }
    function texto(tag, valor, clase) {
        const el = document.createElement(tag);
        el.textContent = valor;
        if (clase) el.className = clase;
        return el;
    }
    function crearFila(producto, cambios) {
        const fila = document.createElement('form');
        fila.className = 'admin-product-row';
        fila.dataset.producto = producto.id;
        const nombre = document.createElement('div');
        nombre.className = 'admin-product-name';
        nombre.append(texto('small', colecciones[producto.categoria]), texto('strong', producto.nombre));
        if (producto.pack > 1) nombre.append(texto('small', producto.pack + ' unidades por bandeja'));
        else if (producto.categoria === 'sorpresas') nombre.append(texto('small', 'Precio por caja'));

        const precioLabel = document.createElement('label');
        precioLabel.append(texto('span', 'Precio (CLP)'));
        const precio = document.createElement('input');
        precio.type = 'number'; precio.min = '0'; precio.max = '999999999'; precio.step = '1'; precio.required = true;
        precio.value = cambios[producto.id]?.precio ?? producto.precio;
        precioLabel.append(precio);
        const stockLabel = document.createElement('label');
        stockLabel.append(texto('span', 'Disponibilidad'));
        const stock = document.createElement('select');
        for (const [value, label] of Object.entries(sucreCatalogo.etiquetas)) {
            const opcion = texto('option', label);
            opcion.value = value;
            stock.append(opcion);
        }
        stock.value = cambios[producto.id]?.estado ?? STOCK[producto.id] ?? 'disponible';
        stockLabel.append(stock);
        const cantidadLabel = document.createElement('label');
        const unidad = producto.pack > 1 ? 'Bandejas disponibles' : producto.categoria === 'sorpresas' ? 'Cajas disponibles' : 'Unidades disponibles';
        cantidadLabel.append(texto('span', unidad));
        const cantidad = document.createElement('input');
        cantidad.type='number'; cantidad.min='0'; cantidad.max='99999'; cantidad.step='1';
        cantidad.placeholder='Sin límite';
        cantidad.value=cambios[producto.id]?.cantidad ?? '';
        const alerta = texto('small','','inventory-row-alert');
        function actualizarAlerta(n) {
            const e = n===0?'zero':n>0&&n<=3?'low':'normal';
            alerta.dataset.level=e;
            alerta.textContent=e==='zero'?'Sin existencias':e==='low'?'Existencias bajas':'';
        }
        actualizarAlerta(cambios[producto.id]?.cantidad);
        cantidadLabel.append(cantidad,alerta);
        const guardar = texto('button', 'Guardar cambios', 'button');
        guardar.type = 'submit';
        const fechas = document.createElement('details');
        fechas.className='admin-season-dates';
        const resumen=texto('summary','');
        const tituloTemporada=texto('span','Programar temporada');
        const temporadaBadge=texto('span','','admin-season-state');
        resumen.append(tituloTemporada,temporadaBadge);
        const campos=document.createElement('div');
        campos.className='admin-season-fields';
        function campoFecha(titulo,valor) {
            const label=document.createElement('label');
            label.append(texto('span',titulo));
            const input=document.createElement('input');
            input.type='date';input.min='0001-01-01';input.max='9999-12-31';input.value=valor||'';
            label.append(input);campos.append(label);return input;
        }
        const desde=campoFecha('Disponible desde',cambios[producto.id]?.desde);
        const hasta=campoFecha('Disponible hasta (inclusive)',cambios[producto.id]?.hasta);
        const nota=texto('p','Deja ambas fechas vacías para mostrar el producto todo el año.','admin-season-note');
        const etiquetasTemporada={none:'Sin fechas',upcoming:'Próximamente',active:'Temporada activa',ended:'Temporada finalizada'};
        function estadoFechas(filaActual) {
            const e=sucreAdminCatalogo.estadoTemporada(filaActual);
            if(temporadaBadge.dataset.state!==e){temporadaBadge.dataset.state=e;temporadaBadge.textContent=etiquetasTemporada[e];}
        }
        estadoFechas(cambios[producto.id]);
        fechas.dataset.scheduleProduct=producto.id;
        fechas.append(resumen,campos,nota);
        const aviso = texto('span', '', 'admin-row-status');
        aviso.setAttribute('role', 'status');
        fila.append(nombre, precioLabel, stockLabel, cantidadLabel, guardar, fechas, aviso);
        fila.addEventListener('submit', e => {
            e.preventDefault();
            const valor = precio.valueAsNumber;
            if (!sucreAdminCatalogo.precioValido(valor)) {
                aviso.textContent = 'Introduce un precio válido en pesos chilenos.';
                return;
            }
            const n = cantidad.value === '' ? null : cantidad.valueAsNumber;
            if (n!==null && !sucreAdminCatalogo.cantidadValida(n)) { aviso.textContent='Introduce una cantidad entera válida.'; return; }
            if(!sucreAdminCatalogo.fechasValidas(desde.value,hasta.value)){
                fechas.open=true;aviso.textContent='La fecha final debe ser igual o posterior a la inicial.';return;
            }
            const ok = sucreAdminCatalogo.guardar(producto.id, valor, stock.value, n, desde.value,hasta.value,producto.precioVerificado?producto.precio:null);
            aviso.textContent = ok ? 'Cambios guardados.' : 'No se pudieron guardar los cambios.';
            if (ok) { actualizarAlerta(n); estadoFechas({desde:desde.value,hasta:hasta.value}); actualizarResumen(); }
        });
        return fila;
    }
    function mostrarCatalogo() {
        const cambios = sucreAdminCatalogo.leer();
        $('admin-products').replaceChildren(...catalogo.map(p => crearFila(p, cambios)));
        $('admin-loading').hidden = !catalogoPendiente;
        filtrar();
        actualizarResumen();
    }
    document.addEventListener('sucre-temporada-cambio',()=>{
        const datos=sucreAdminCatalogo.leer();
        const etiquetas={none:'Sin fechas',upcoming:'Próximamente',active:'Temporada activa',ended:'Temporada finalizada'};
        admin.querySelectorAll('[data-schedule-product]').forEach(el=>{
            const estado=sucreAdminCatalogo.estadoTemporada(datos[el.dataset.scheduleProduct]);
            const badge=el.querySelector('.admin-season-state');
            if(badge.dataset.state!==estado){badge.dataset.state=estado;badge.textContent=etiquetas[estado];}
        });
        actualizarResumen();
    });
    $('admin-category').addEventListener('change', filtrar);
    filtroCantidad.addEventListener('change',filtrar);
    $('admin-search').addEventListener('input', filtrar);
    $('admin-reset').addEventListener('click', () => {
        $('admin-reset-box').hidden = false;
        $('admin-reset-no').focus();
    });
    $('admin-reset-no').addEventListener('click', () => {
        $('admin-reset-box').hidden = true;
        $('admin-reset').focus();
    });
    $('admin-reset-yes').addEventListener('click', () => {
        const ok = sucreAdminCatalogo.restaurar(Object.fromEntries(catalogo.filter(p=>p.precioVerificado).map(p=>[p.id,p.precio])));
        $('admin-reset-box').hidden = true;
        if (ok) mostrarCatalogo();
        $('admin-catalog-status').textContent = ok ? 'Catálogo restaurado.' : 'No se pudo restaurar el catálogo.';
        $('admin-reset').focus();
    });

    function mostrarPedidos() {
        const pedidos = sucrePerfil.pedidos();
        const lista = $('admin-orders');
        lista.replaceChildren();
        if (!pedidos.length) {
            lista.append(texto('p', 'Aún no tienes pedidos de prueba. Confirma un pedido con un perfil de demostración activo.'));
            actualizarResumen();
            return;
        }
        for (const pedido of pedidos) {
            const fila = document.createElement('details');
            fila.className = 'admin-order-row';
            const encabezado = document.createElement('summary');
            const referencia = 'SC-' + pedido.id.toUpperCase();
            const etapa = sucrePerfil.etapasPedido.find(e => e.id === pedido.estado);
            encabezado.append(texto('strong', referencia), texto('span', etapa?.nombre || 'Confirmado', 'admin-order-status'), texto('strong', formato.format(pedido.total)));
            fila.append(encabezado);
            const detalle = document.createElement('div');
            detalle.className = 'admin-order-detail';
            const fecha = new Date(pedido.fecha);
            detalle.append(texto('p', Number.isNaN(fecha.getTime()) ? 'Fecha no disponible' : fechas.format(fecha)));
            const productos = document.createElement('ul');
            for (const p of pedido.productos) {
                if (!p || typeof p.nombre !== 'string' || !Number.isSafeInteger(p.cantidad) || !sucreAdminCatalogo.precioValido(p.precio)) continue;
                productos.append(texto('li', p.cantidad + ' × ' + p.nombre + ' · ' + formato.format(p.cantidad * p.precio)));
            }
            detalle.append(productos);
            const desgloseCupon = detalleCuponPedido(pedido);
            if (desgloseCupon) detalle.append(desgloseCupon);
            if (pedido.estado !== 'finalizado') {
                const avanzar = texto('button', 'Avanzar estado simulado', 'button');
                avanzar.type = 'button';
                avanzar.addEventListener('click', () => {
                    const estado = sucrePerfil.avanzarPedidoDemo(pedido.id);
                    mostrarPedidos();
                    const nueva = [...lista.children].find(el => el.querySelector('summary strong')?.textContent === referencia);
                    if (nueva) { nueva.open = true; nueva.querySelector('summary').focus(); }
                    $('admin-orders-status').textContent = estado ? 'Estado actualizado.' : 'No se pudo actualizar el estado.';
                });
                detalle.append(avanzar);
            }
            fila.append(detalle);
            lista.append(fila);
        }
        actualizarResumen();
    }
    window.addEventListener('storage', e => {
        if (e.key === 'sucreDemoPedidos' || e.key === null) mostrarPedidos();
        if (e.key === sucreAdminCatalogo.clave || e.key === null) mostrarCatalogo();
    });
    let catalogoPendiente=true;
    const botonCSV=sucreCSV.control(filtrosAdmin,'Exportar inventario CSV',filtrado=>{
        if(catalogoPendiente)return false;
        const datos=sucreAdminCatalogo.leer();
        const filas=sucreCSV.inventario(filtrado?catalogo.filter(cumpleFiltros):catalogo,datos,colecciones,sucreCatalogo.estado);
        return sucreCSV.descargar('inventario',sucreCSV.columnasInventario,filas);
    });
    botonCSV.disabled=true;
    mostrarPedidos();
    sucreCarga.marcar($('admin-loading'),true,$('admin-products'));
    leerCatalogos().finally(()=>{
        catalogoPendiente=false;
        botonCSV.disabled=false;
        sucreCarga.marcar($('admin-loading'),false,$('admin-products'));
        mostrarCatalogo();
    });
})();

/* ==================================================
   INTERFAZ DEL PERSONALIZADOR
   ================================================== */
(() => {
    const ruta = location.pathname.split('/').pop() || 'index.html';
    // Acceso desde la colección de pasteles, sin ensanchar el menú principal.
    if (ruta === 'pasteles.html') {
        const catalogo = document.querySelector('.product-grid');
        if (catalogo && !document.querySelector('.builder-promo')) {
            const bloque = document.createElement('section');
            bloque.className = 'builder-promo';
            bloque.innerHTML = '<div><h2>Un pastel a tu medida.</h2><p>Combina el tamaño, el sabor, el relleno y la decoración para una ocasión especial.</p></div><a class="button" href="personalizar.html">Personaliza tu pastel ↗</a>';
            catalogo.after(bloque);
        }
    }
    const pagina = document.querySelector('#cake-builder');
    if (!pagina) return;
    const form = pagina.querySelector('#cake-builder-form');
    const campos = pagina.querySelector('#builder-fields');
    const resumen = pagina.querySelector('#builder-summary');
    const total = pagina.querySelector('#builder-total');
    const boton = pagina.querySelector('#builder-submit');
    const estado = pagina.querySelector('#builder-status');

    function el(tipo, texto, clase) {
        const nodo = document.createElement(tipo);
        if (texto !== null) nodo.textContent = texto;
        if (clase) nodo.className = clase;
        return nodo;
    }

    // Opciones con valores estables: la URL transporta solo identificadores.
    for (const grupo of sucrePastel.grupos) {
        const seccion = el('fieldset', null, 'builder-fieldset');
        seccion.append(el('legend', grupo.nombre[0]));
        const opciones = el('div', null, 'builder-options');
        grupo.opciones.forEach((opcion, i) => {
            const etiqueta = el('label', null, 'builder-choice');
            const input = document.createElement('input');
            input.type = 'radio';
            input.name = grupo.id;
            input.value = opcion[0];
            input.required = true;
            input.defaultChecked = i === 0;
            const contenido = el('span', null, 'builder-choice-content');
            contenido.append(el('strong', opcion[1]));
            const precio = grupo.id === 'tamano' ? sucrePastel.formato.format(opcion[4])
                : opcion[4] ? '+' + sucrePastel.formato.format(opcion[4]) : 'Incluido';
            contenido.append(el('small', precio));
            etiqueta.append(input, contenido);
            opciones.append(etiqueta);
        });
        seccion.append(opciones);
        campos.append(seccion);
    }

    function actualizar() {
        const seleccion = sucrePastel.leer(new FormData(form));
        boton.disabled = !seleccion;
        if (!seleccion) return;
        resumen.replaceChildren();
        for (const { grupo, opcion } of seleccion) {
            const fila = el('div', null, 'builder-summary-row');
            fila.append(el('dt', grupo.nombre[0]), el('dd', opcion[1]));
            resumen.append(fila);
        }
        total.textContent = sucrePastel.formato.format(sucrePastel.total(seleccion));
        estado.textContent = '';
    }
    form.addEventListener('change', actualizar);
    form.addEventListener('reset', () => requestAnimationFrame(actualizar));
    form.addEventListener('submit', e => {
        if (!sucrePastel.leer(new FormData(form))) {
            e.preventDefault();
            estado.textContent = 'Completa todas las opciones.';
        }
    });
    actualizar();
})();

/* ==================================================
   SECCIÓN DE VISTOS RECIENTEMENTE
   Solo Inicio y colecciones. Aparece cuando existe historial.
   ================================================== */
(() => {
    const ruta = location.pathname.split('/').pop() || 'index.html';
    const colecciones = {
        pasteles: 'Pasteles', cupcakes: 'Cupcakes', eclairs: 'Éclairs',
        boulangerie: 'Boulangerie', sorpresas: 'Cajas sorpresa', temporada: 'De temporada', ediciones: 'Ediciones especiales'
    };
    if (ruta !== 'index.html' && !Object.hasOwn(colecciones, ruta.replace(/\.html$/, ''))) return;
    const ancla = ruta === 'index.html'
        ? document.querySelector('.season-promo') || document.querySelector('#coleccion')
        : ruta === 'ediciones.html' ? document.querySelector('.special-season') : document.querySelector('.builder-promo') || document.querySelector('.catalog-no-results') || document.querySelector('.product-grid');
    if (!ancla) return;

    const seccion = document.createElement('section');
    seccion.className = 'recent-section';
    seccion.id = 'vistos-recientemente';
    seccion.setAttribute('aria-labelledby', 'recent-title');
    seccion.hidden = true;
    seccion.innerHTML = `
        <div class="recent-heading">
            <div><h2 id="recent-title" tabindex="-1">Vistos recientemente</h2><p>Vuelve a las creaciones que consultaste.</p></div>
            <button type="button" class="login-button recent-clear">Borrar historial de visitas</button>
        </div>
        <div class="recent-grid"></div>
        <p class="recent-status" role="status" aria-live="polite"></p>`;
    ancla.after(seccion);
    const lista = seccion.querySelector('.recent-grid');
    const borrar = seccion.querySelector('.recent-clear');
    const estado = seccion.querySelector('.recent-status');

    function mostrar(mantenerVacio = false) {
        const productos = sucreVistos.leer();
        seccion.hidden = !productos.length && !mantenerVacio;
        borrar.hidden = !productos.length;
        lista.hidden = !productos.length;
        lista.replaceChildren();
        if (productos.length) estado.textContent = '';

        for (const p of productos) {
            const categoria = p.id.split('-')[0];
            const enlace = document.createElement('a');
            enlace.className = 'recent-card';
            enlace.href = categoria + '.html?detalle=' + encodeURIComponent(p.id) + '#producto-' + p.id;
            const foto = document.createElement('div');
            foto.className = 'recent-photo';
            const sinFoto = document.createElement('span');
            sinFoto.className = 'recent-placeholder';
            sinFoto.setAttribute('aria-hidden', 'true');
            sinFoto.textContent = '✦';
            foto.append(sinFoto);
            if (p.imagen) {
                const img = document.createElement('img');
                img.alt = '';
                img.loading = 'lazy';
                img.decoding = 'async';
                img.addEventListener('error', () => img.remove(), { once: true });
                img.src = p.imagen;
                foto.append(img);
            }
            const info = document.createElement('div');
            info.className = 'recent-info';
            const tipo = document.createElement('small');
            tipo.textContent = colecciones[categoria];
            const nombre = document.createElement('strong');
            nombre.textContent = p.nombre;
            const disponibilidad = document.createElement('span');
            const stock = sucreCatalogo.estado(p.id);
            disponibilidad.className = 'stock-label stock-' + stock;
            disponibilidad.textContent = sucreCatalogo.etiquetas[stock];
            info.append(tipo, nombre, disponibilidad);
            enlace.append(foto, info);
            lista.append(enlace);
        }
    }
    borrar.addEventListener('click', () => {
        const ok = sucreVistos.limpiar();
        mostrar(true);
        estado.textContent = ok ? 'Historial de visitas eliminado.' : 'No se pudo borrar el historial de este navegador.';
        if (ok) seccion.querySelector('#recent-title').focus({ preventScroll: true });
    });
    document.addEventListener('sucre-vistos-actualizados', () => mostrar());
    window.addEventListener('pageshow', e => { if (e.persisted) mostrar(); });
    mostrar();
})();

/* ==================================================
   COMPROBANTE: PÁGINA PARA CONSULTA E IMPRESIÓN
   ================================================== */
(() => {
    const pagina = document.querySelector('#receipt-page');
    if (!pagina) return;
    const $ = id => pagina.querySelector('#' + id);
    const id = new URLSearchParams(location.search).get('pedido');
    const pedido = sucreComprobante.leer(id);
    if (!pedido) {
        $('receipt-empty').hidden = false;
        return;
    }
    const formato = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
    const fecha = new Intl.DateTimeFormat('es-CL', { dateStyle: 'short', timeStyle: 'short' });
    $('receipt-reference').textContent = 'SC-' + pedido.id.toUpperCase();
    $('receipt-date').textContent = fecha.format(new Date(pedido.fecha));
    for (const p of pedido.productos) {
        const fila = document.createElement('tr');
        const nombre = document.createElement('th');
        nombre.scope = 'row';
        nombre.textContent = p.nombre;
        const cantidad = document.createElement('td');
        if (p.unidadesBandeja > 1) {
            cantidad.textContent = p.cantidad + (p.cantidad === 1 ? ' bandeja' : ' bandejas');
            const unidades = document.createElement('small');
            unidades.textContent = p.cantidad * p.unidadesBandeja + ' unidades';
            cantidad.append(unidades);
        } else {
            const cajas = p.claveProducto.startsWith('sorpresas-');
            cantidad.textContent = p.cantidad + (cajas ? (p.cantidad === 1 ? ' caja' : ' cajas') : (p.cantidad === 1 ? ' unidad' : ' unidades'));
        }
        const precio = document.createElement('td');
        precio.textContent = formato.format(p.precio);
        const importe = document.createElement('td');
        importe.textContent = formato.format(p.precio * p.cantidad);
        fila.append(nombre, cantidad, precio, importe);
        $('receipt-items').append(fila);
    }
    $('receipt-subtotal').textContent = formato.format(pedido.subtotal);
    $('receipt-total').textContent = formato.format(pedido.total);
    $('receipt-coupon-row').hidden = !pedido.cupon;
    $('receipt-coupon').textContent = pedido.cupon;
    if (sucreRegalos.esCodigo(pedido.cupon)) {
        $('receipt-coupon-row').querySelector('dt').textContent = 'Tarjeta aplicada';
        $('receipt-discount-row').querySelector('dt').textContent = 'Saldo utilizado';
    }
    $('receipt-discount-row').hidden = !pedido.descuento;
    $('receipt-discount').textContent = '−' + formato.format(pedido.descuento);
    $('receipt-content').hidden = false;
    $('receipt-print').addEventListener('click', () => window.print());
})();

/* ==================================================
   VENTANA DE PREFERENCIAS
   Accesible desde la cuenta (sin iniciar sesión) o desde el pie.
   ================================================== */
(() => {
    const cuenta = document.querySelector('.account-dropdown');
    const pie = document.querySelector('.footer-bottom') || document.querySelector('footer');
    if (!cuenta && !pie) return;

    const ventana = document.createElement('dialog');
    ventana.className = 'preferences-dialog';
    ventana.id = 'preferences-dialog';
    ventana.setAttribute('aria-labelledby', 'preferences-title');
    ventana.innerHTML = `
        <div class="preferences-heading">
            <h2 id="preferences-title">Preferencias</h2>
            <button type="button" class="preferences-close" aria-label="Cerrar preferencias">×</button>
        </div>
        <p class="preferences-intro">Personaliza tu experiencia en Sucré Cherry.</p>
        <div class="preferences-options">
            <label class="preferences-row">
                <span><strong>Apariencia</strong><small>Elige los colores de la tienda.</small></span>
                <select id="preferences-theme" class="preferences-theme">
                    <option value="dark">Modo oscuro</option>
                    <option value="light">Modo claro</option>
                </select>
            </label>
            <label class="preferences-row">
                <span><strong>Decoración de temporada</strong><small>Personaliza los detalles festivos sin cambiar el tema claro u oscuro.</small></span>
                <select id="preferences-decoration" class="preferences-theme">
                    <option value="auto">Automática (diciembre)</option>
                    <option value="classic">Clásica</option>
                    <option value="christmas">Navideña</option>
                </select>
            </label>
            <label class="preferences-row">
                <span><strong>Estilo del cursor</strong><small>Elige el puntero. Se usa el del sistema en contraste alto.</small></span>
                <select id="preferences-cursor" class="preferences-theme">
                    <option value="system">Del sistema</option>
                    <option value="cherry">Sucré Cherry</option>
                    <option value="elegant">Elegante</option>
                    <option value="pusheen">Pusheen</option>
                </select>
            </label>
            <label class="preferences-row">
                <span><strong>Tamaño del texto</strong><small>Aumenta el tamaño de las letras de la página.</small></span>
                <select id="preferences-text" class="preferences-theme">
                    <option value="normal">Normal (100%)</option>
                    <option value="grande">Grande (115%)</option>
                    <option value="extra">Muy grande (130%)</option>
                </select>
            </label>
            <label class="preferences-row">
                <span><strong>Contraste alto</strong><small>Hace más visibles los textos, bordes y controles.</small></span>
                <input type="checkbox" id="preferences-contrast" role="switch">
            </label>
            <label class="preferences-row">
                <span><strong>Resaltar enlaces</strong><small>Subraya los enlaces de texto para distinguirlos mejor.</small></span>
                <input type="checkbox" id="preferences-links" role="switch">
            </label>
            <label class="preferences-row">
                <span><strong>Sonido del carrito</strong><small>Reproduce una notificación al añadir un producto.</small></span>
                <input type="checkbox" id="preferences-sound" role="switch">
            </label>
            <label class="preferences-row">
                <span><strong>Animaciones</strong><small>Efectos de entrada, desplazamiento y movimiento al interactuar.</small></span>
                <input type="checkbox" id="preferences-motion" role="switch">
            </label>
            <p class="preferences-system" hidden>Tu dispositivo solicita reducir el movimiento. Respetamos esa preferencia.</p>
        </div>
        <p class="preferences-note">Las preferencias se guardan en este navegador.</p>
        <p class="preferences-status" role="status" aria-live="polite"></p>
        <div class="preferences-actions">
            <button type="button" class="login-button preferences-reset">Restablecer preferencias</button>
            <button type="button" class="button preferences-done">Listo</button>
        </div>`;
    document.body.append(ventana);

    const tema = ventana.querySelector('#preferences-theme');
    const decoracion = ventana.querySelector('#preferences-decoration');
    const cursor = ventana.querySelector('#preferences-cursor');
    const texto = ventana.querySelector('#preferences-text');
    const contraste = ventana.querySelector('#preferences-contrast');
    const enlaces = ventana.querySelector('#preferences-links');
    const sonido = ventana.querySelector('#preferences-sound');
    const animaciones = ventana.querySelector('#preferences-motion');
    const notaSistema = ventana.querySelector('.preferences-system');
    const estado = ventana.querySelector('.preferences-status');
    let origen = null;
    function actualizar() {
        tema.value = sucrePreferencias.tema();
        decoracion.value = sucrePreferencias.decoracion();
        cursor.value = sucrePreferencias.cursor();
        texto.value = sucrePreferencias.texto();
        contraste.checked = sucrePreferencias.contraste();
        enlaces.checked = sucrePreferencias.enlaces();
        sonido.checked = sucrePreferencias.sonido();
        animaciones.checked = sucrePreferencias.animaciones();
        animaciones.disabled = sucrePreferencias.movimientoSistema();
        notaSistema.hidden = !sucrePreferencias.movimientoSistema();
    }
    function mostrarEstado(guardado) {
        estado.textContent = guardado ? 'Preferencias guardadas.' : 'Cambios aplicados, pero no se pudieron guardar en el navegador.';
    }
    tema.addEventListener('change', () => mostrarEstado(sucrePreferencias.cambiar('tema', tema.value)));
    decoracion.addEventListener('change', () => mostrarEstado(sucrePreferencias.cambiar('decoracion', decoracion.value)));
    cursor.addEventListener('change', () => mostrarEstado(sucrePreferencias.cambiar('cursor', cursor.value)));
    texto.addEventListener('change', () => mostrarEstado(sucrePreferencias.cambiar('texto', texto.value)));
    contraste.addEventListener('change', () => mostrarEstado(sucrePreferencias.cambiar('contraste', contraste.checked)));
    enlaces.addEventListener('change', () => mostrarEstado(sucrePreferencias.cambiar('enlaces', enlaces.checked)));
    sonido.addEventListener('change', () => mostrarEstado(sucrePreferencias.cambiar('sonido', sonido.checked)));
    animaciones.addEventListener('change', () => mostrarEstado(sucrePreferencias.cambiar('animaciones', animaciones.checked)));
    ventana.querySelector('.preferences-reset').addEventListener('click', () => mostrarEstado(sucrePreferencias.restablecer()));
    document.addEventListener('sucre-preferencias-actualizadas', actualizar);

    function cerrar() { ventana.close(); }
    ventana.querySelector('.preferences-close').addEventListener('click', cerrar);
    ventana.querySelector('.preferences-done').addEventListener('click', cerrar);
    ventana.addEventListener('close', () => {
        if (origen?.isConnected) origen.focus();
        origen = null;
    });
    ventana.addEventListener('click', e => {
        if (e.target !== ventana) return;
        const r = ventana.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrar();
    });

    function acceso(destino, antes = null) {
        if (!destino) return;
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'preferences-open';
        boton.setAttribute('aria-haspopup', 'dialog');
        boton.setAttribute('aria-controls', ventana.id);
        boton.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="10" cy="18" r="2" fill="currentColor" stroke="none"/></svg><span>Preferencias</span>';
        boton.addEventListener('click', () => {
            if (ventana.open) return;
            // Si el acceso estaba en el menú desplegable, devolver el foco al icono.
            const desplegable = boton.closest('.account-menu');
            origen = desplegable?.querySelector('summary') || boton;
            if (desplegable) desplegable.open = false;
            estado.textContent = '';
            actualizar();
            ventana.showModal();
            ventana.querySelector('.preferences-close').focus();
        });
        destino.insertBefore(boton, antes);
    }
    acceso(cuenta, cuenta?.querySelector('a,button') || null);
    acceso(pie);
    actualizar();
})();

/* ==================================================
   RESERVAS DE MESAS — simulación local
   Cuatro mesas de hasta seis personas, turnos de dos horas.
   No pide datos personales ni comunica con un servidor.
   ================================================== */
const sucreReservas = (() => {
    const clave = 'sucreCherryReservas';
    const horarios = ['10:00','12:00','14:00','16:00','18:00'];
    const capacidad = 4;
    function fechaLocal(d) {
        return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    }
    function limites(ahora = new Date()) {
        const max = new Date(ahora);
        max.setDate(max.getDate()+30);
        return { min: fechaLocal(ahora), max: fechaLocal(max) };
    }
    function fechaValida(fecha) {
        if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
        const d = new Date(fecha+'T12:00:00');
        return Number.isFinite(d.getTime()) && fechaLocal(d) === fecha;
    }
    function futuro(fecha, hora, ahora = new Date()) {
        return fechaValida(fecha) && horarios.includes(hora) && new Date(fecha+'T'+hora+':00') > ahora;
    }
    function leer() {
        try {
            const datos = JSON.parse(localStorage.getItem(clave));
            return Array.isArray(datos) ? datos.filter(r => r && typeof r.id === 'string'
                && /^[a-z0-9-]{1,64}$/.test(r.id) && fechaValida(r.fecha)
                && horarios.includes(r.hora) && Number.isInteger(r.personas)
                && r.personas >= 1 && r.personas <= 6
                && Number.isInteger(r.mesa) && r.mesa >= 1 && r.mesa <= capacidad
                && typeof r.cancelada === 'boolean') : [];
        } catch { return []; }
    }
    function mesasLibres(fecha, hora, ahora = new Date(), datos = leer()) {
        const { min, max } = limites(ahora);
        if (!futuro(fecha,hora,ahora) || fecha < min || fecha > max) return [];
        const ocupadas = new Set(datos.filter(r => !r.cancelada && r.fecha === fecha && r.hora === hora).map(r => r.mesa));
        return Array.from({length:capacidad},(_,i)=>i+1).filter(mesa => !ocupadas.has(mesa));
    }
    function reservar(fecha, hora, personas, ahora = new Date()) {
        if (!Number.isInteger(personas) || personas < 1 || personas > 6) return {error:'datos'};
        const datos = leer();
        const libres = mesasLibres(fecha,hora,ahora,datos);
        if (!libres.length) return {error:'horario'};
        const reserva = { id: Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9),
            fecha, hora, personas, mesa:libres[0], cancelada:false };
        const activas = datos.filter(r => !r.cancelada && futuro(r.fecha,r.hora,ahora));
        const anteriores = datos.filter(r => !activas.includes(r));
        // No borrar reservas activas para limitar el historial.
        try { localStorage.setItem(clave,JSON.stringify([reserva,...activas,...anteriores.slice(0,30)])); document.dispatchEvent(new Event('sucre-notificaciones-actualizar')); }
        catch { return {error:'guardar'}; }
        return {reserva};
    }
    function cancelar(id, ahora = new Date()) {
        const datos = leer();
        const reserva = datos.find(r => r.id === id);
        if (!reserva || reserva.cancelada || !futuro(reserva.fecha,reserva.hora,ahora)) return false;
        reserva.cancelada = true;
        try { localStorage.setItem(clave,JSON.stringify(datos)); document.dispatchEvent(new Event('sucre-notificaciones-actualizar')); return true; } catch { return false; }
    }
    // Solo elimina las reservas de prueba, no el resto de localStorage.
    function borrarHistorial() {
        try { localStorage.removeItem(clave); document.dispatchEvent(new Event('sucre-notificaciones-actualizar')); return true; }
        catch { return false; }
    }
    return { clave, horarios, limites, leer, futuro, mesasLibres, reservar, cancelar, borrarHistorial };
})();

(() => {
    // Accesos visibles sin agrandar los siete enlaces del menú principal.
    document.querySelectorAll('.footer-grid > div').forEach(grupo => {
        if (grupo.querySelector('h3')?.textContent.trim() !== 'La maison' || grupo.querySelector('a[href="reservas.html"]')) return;
        const a = document.createElement('a');
        a.href = 'reservas.html';
        a.textContent = 'Reservar mesa';
        grupo.append(a);
    });
    const pagina = location.pathname.split('/').pop() || 'index.html';
    const punto = pagina === 'index.html' ? document.querySelector('.atelier') :
        pagina === 'contacto.html' ? document.querySelector('.faq-contact-access') || document.querySelector('main') : null;
    if (punto && !document.querySelector('.reservation-promo')) {
        const promo = document.createElement('section');
        promo.className = 'reservation-promo';
        promo.innerHTML = '<div><h2>Una mesa para ti.</h2><p>Elige el día y la hora de tu próxima visita de demostración.</p></div><a class="login-button" href="reservas.html">Reservar mesa ↗</a>';
        punto.after(promo);
    }

    const root = document.querySelector('#reservation-page');
    if (!root) return;
    const $ = id => root.querySelector('#'+id);
    const fecha = $('reservation-date'), hora = $('reservation-time'), personas = $('reservation-guests');
    const boton = $('reservation-submit'), lista = $('reservation-list');
    const status = $('reservation-status'), historyStatus = $('reservation-history-status');
    // Inyectar los controles para conservar el HTML de reservas existente.
    const tituloHistorial = root.querySelector('#mis-reservas > h2');
    const cabecera = document.createElement('div');
    cabecera.className = 'reservation-history-heading';
    tituloHistorial.before(cabecera);
    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'login-button reservation-clear';
    borrar.textContent = 'Borrar historial';
    borrar.setAttribute('aria-controls', 'reservation-clear-confirm');
    borrar.setAttribute('aria-expanded', 'false');
    cabecera.append(tituloHistorial, borrar);
    const confirmacion = document.createElement('div');
    confirmacion.id = 'reservation-clear-confirm';
    confirmacion.className = 'reservation-clear-confirm';
    confirmacion.hidden = true;
    confirmacion.innerHTML = '<p>¿Borrar todas las reservas de este navegador? Las mesas reservadas quedarán libres. Esta acción no se puede deshacer.</p><div><button type="button" class="login-button" data-clear-no>Conservar reservas</button><button type="button" class="button" data-clear-yes>Sí, borrar historial</button></div>';
    cabecera.after(confirmacion);
    const conservar = confirmacion.querySelector('[data-clear-no]');
    const confirmar = confirmacion.querySelector('[data-clear-yes]');
    function cerrarConfirmacion(devolverFoco = false) {
        confirmacion.hidden = true;
        borrar.setAttribute('aria-expanded', 'false');
        if (devolverFoco && !borrar.hidden) borrar.focus();
    }
    borrar.addEventListener('click', () => {
        historyStatus.textContent = '';
        if (!confirmacion.hidden) { cerrarConfirmacion(true); return; }
        confirmacion.hidden = false;
        borrar.setAttribute('aria-expanded', 'true');
        conservar.focus();
    });
    conservar.addEventListener('click', () => cerrarConfirmacion(true));
    confirmacion.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); cerrarConfirmacion(true); }
    });
    confirmar.addEventListener('click', () => {
        if (!sucreReservas.borrarHistorial()) {
            historyStatus.textContent = 'No se pudo borrar el historial de reservas.';
            return;
        }
        cerrarConfirmacion();
        mostrarHistorial();
        actualizarHoras();
        historyStatus.textContent = 'Historial de reservas eliminado.';
        historyStatus.tabIndex = -1;
        historyStatus.focus();
    });
    const formatoFecha = new Intl.DateTimeFormat('es-CL',{dateStyle:'medium'});
    function actualizarHoras() {
        const actual = new Date();
        const {min,max} = sucreReservas.limites(actual);
        fecha.min=min; fecha.max=max;
        const anterior = hora.value;
        hora.replaceChildren();
        for (const h of sucreReservas.horarios) {
            const op = document.createElement('option');
            op.value=h;
            op.textContent=h;
            op.disabled=!sucreReservas.mesasLibres(fecha.value,h,actual).length;
            hora.append(op);
        }
        if ([...hora.options].some(op => op.value===anterior && !op.disabled)) hora.value=anterior;
        else hora.value=[...hora.options].find(op=>!op.disabled)?.value || '';
        actualizarDisponibilidad();
    }
    function actualizarDisponibilidad() {
        const libres=sucreReservas.mesasLibres(fecha.value,hora.value).length;
        boton.disabled=!libres;
        $('reservation-availability').textContent=libres ? (libres===1?'1 mesa disponible':libres+' mesas disponibles'):'No hay mesas disponibles en este horario.';
    }
    function mostrarHistorial() {
        const datos=sucreReservas.leer();
        lista.replaceChildren();
        $('reservation-empty').hidden=!!datos.length;
        borrar.hidden = !datos.length;
        if (!datos.length) cerrarConfirmacion();
        for (const r of datos) {
            const activa=!r.cancelada && sucreReservas.futuro(r.fecha,r.hora);
            const fila=document.createElement('article');
            fila.className='reservation-row';
            const detalles=document.createElement('div');
            const ref=document.createElement('strong');
            ref.textContent='SC-R-'+r.id.toUpperCase();
            const texto=document.createElement('p');
            texto.textContent=formatoFecha.format(new Date(r.fecha+'T12:00:00'))+' · '+r.hora;
            const datosMesa=document.createElement('p');
            const cantidad = document.createElement('span');
            cantidad.textContent=r.personas+(r.personas===1?' persona':' personas');
            datosMesa.append(cantidad,document.createTextNode(' · '));
            const mesa=document.createElement('span');
            mesa.textContent='Mesa '+r.mesa;
            datosMesa.append(mesa);
            detalles.append(ref,texto,datosMesa);
            const acciones=document.createElement('div');
            acciones.className='reservation-row-actions';
            const etiqueta=document.createElement('span');
            etiqueta.className='reservation-badge';
            etiqueta.dataset.state=r.cancelada?'cancelled':activa?'active':'past';
            etiqueta.textContent=r.cancelada?'Cancelada':activa?'Confirmada':'Pasada';
            acciones.append(etiqueta);
            if (activa) {
                const cancelar=document.createElement('button');
                cancelar.type='button';
                cancelar.className='login-button';
                cancelar.textContent='Cancelar reserva';
                cancelar.addEventListener('click',()=>{
                    if (!sucreReservas.cancelar(r.id)) {
                        historyStatus.textContent='No se pudo cancelar la reserva.';
                        return;
                    }
                    mostrarHistorial();
                    actualizarHoras();
                    historyStatus.textContent='Reserva cancelada.';
                    historyStatus.tabIndex=-1;
                    historyStatus.focus();
                });
                acciones.append(cancelar);
            }
            fila.append(detalles,acciones);
            lista.append(fila);
        }
    }
    // Si los turnos de hoy ya terminaron o están completos, sugerir el siguiente día disponible.
    const hoy = new Date();
    for (let i=0;i<=30;i++) {
        const dia = new Date(hoy);
        dia.setDate(dia.getDate()+i);
        const candidata = sucreReservas.limites(dia).min;
        if (sucreReservas.horarios.some(h=>sucreReservas.mesasLibres(candidata,h,hoy).length)) {
            fecha.value=candidata;
            break;
        }
    }
    if (!fecha.value) fecha.value=sucreReservas.limites(hoy).min;
    fecha.addEventListener('change',()=>{status.textContent='';actualizarHoras();});
    hora.addEventListener('change',()=>{status.textContent='';actualizarDisponibilidad();});
    $('reservation-form').addEventListener('submit',e=>{
        e.preventDefault();
        const result=sucreReservas.reservar(fecha.value,hora.value,Number(personas.value));
        if (!result.reserva) {
            status.textContent=result.error==='guardar'?'No se pudo guardar la reserva.':'Revisa la fecha, el horario y la cantidad de personas.';
        } else {
            status.textContent='¡Reserva confirmada! Consulta el resumen en Mis reservas.';
            mostrarHistorial();
        }
        actualizarHoras();
    });
    window.addEventListener('storage',e=>{
        if(e.key===sucreReservas.clave || e.key===null){mostrarHistorial();actualizarHoras();}
    });
    window.addEventListener('pageshow',()=>{mostrarHistorial();actualizarHoras();});
    actualizarHoras();
    mostrarHistorial();
})();


/* ==================================================
   COLECCIONES ESPECIALES
   Selecciones temáticas enlazadas a los productos existentes.
   No se crean IDs, precios ni entradas de carrito duplicadas.
   ================================================== */
(() => {
    // Enlace compartido en el footer, sin añadir elementos al menú principal.
    document.querySelectorAll('.footer-grid > div').forEach(grupo => {
        if (grupo.querySelector('h3')?.textContent.trim() !== 'Colecciones' ||
            grupo.querySelector('a[href="colecciones.html"]')) return;
        const link = document.createElement('a');
        link.href = 'colecciones.html';
        link.textContent = 'Colecciones especiales';
        grupo.append(link);
    });

    const pagina = location.pathname.split('/').pop() || 'index.html';
    if (pagina === 'index.html' && !document.querySelector('.special-promo')) {
        const punto = document.querySelector('.season-promo') || document.querySelector('#coleccion');
        if (punto) {
            const promo = document.createElement('section');
            promo.className = 'special-promo';
            promo.innerHTML = '<div><h2>Encuentra tu próxima favorita.</h2><p>Explora nuestras selecciones de chocolate, frutas y clásicos franceses.</p></div><a class="login-button" href="colecciones.html">Ver colecciones especiales ↗</a>';
            punto.after(promo);
        }
    }

    // Las selecciones por sabores y las ediciones festivas quedan enlazadas.
    const region = document.querySelector('#special-collections .special-season');
    const destino = pagina === 'index.html' ? document.querySelector('.special-promo') : region;
    if (destino && !destino.querySelector('a[href="ediciones.html"]')) {
        const enlace = document.createElement('a');
        enlace.className = 'login-button';
        enlace.href = 'ediciones.html';
        enlace.textContent = 'Ver ediciones especiales ↗';
        destino.append(enlace);
    }
    const tarjetas = [...document.querySelectorAll('[data-special-product]')];
    if (!tarjetas.length) return;
    for (const tarjeta of tarjetas) {
        const imagen = tarjeta.querySelector('img');
        if (imagen) {
            const ocultar = () => imagen.hidden = true;
            imagen.addEventListener('error', ocultar, { once: true });
            if (imagen.complete && !imagen.naturalWidth) ocultar();
        }
    }
    function actualizar() {
        for (const tarjeta of tarjetas) {
            const id = tarjeta.dataset.specialProduct;
            if (!Object.hasOwn(products, id)) continue;
            const stock = sucreCatalogo.estado(id);
            const aviso = tarjeta.querySelector('.special-stock');
            aviso.className = 'special-stock stock-label stock-' + stock;
            aviso.textContent = sucreCatalogo.etiquetas[stock];
        }
    }
    actualizar();
    window.addEventListener('storage', e => {
        if (e.key === sucreAdminCatalogo.clave || e.key === null) actualizar();
    });
    window.addEventListener('pageshow', actualizar);
})();

/* ==================================================
   INTERFAZ DE TARJETAS DE REGALO
   ================================================== */
(() => {
    document.querySelectorAll('.footer-grid > div').forEach(grupo => {
        if (grupo.querySelector('h3')?.textContent.trim() !== 'La maison' ||
            grupo.querySelector('a[href="regalos.html"]')) return;
        const a = document.createElement('a');
        a.href='regalos.html';
        a.textContent='Tarjetas de regalo';
        grupo.append(a);
    });
    const pagina = location.pathname.split('/').pop() || 'index.html';
    if (pagina==='index.html' && !document.querySelector('.gift-promo')) {
        const punto=document.querySelector('.reservation-promo') || document.querySelector('.atelier');
        if(punto) {
            const promo=document.createElement('section');
            promo.className='gift-promo';
            promo.innerHTML='<div><h2>Un regalo para endulzar el día.</h2><p>Personaliza una tarjeta de regalo de demostración.</p></div><a class="login-button" href="regalos.html">Ver tarjetas de regalo ↗</a>';
            punto.after(promo);
        }
    }
    const root=document.querySelector('#gift-page');
    if(!root) return;
    const $=id=>root.querySelector('#'+id);
    const importe=$('gift-amount'), diseno=$('gift-design'), mensaje=$('gift-message');
    const lista=$('gift-list'), estado=$('gift-status'), historialEstado=$('gift-history-status');
    const fmt=sucreFormatoCLP;
    const borrar=document.createElement('button');
    borrar.type='button';
    borrar.className='login-button gift-clear';
    borrar.textContent='Eliminar tarjetas sin saldo';
    lista.before(borrar);
    function preview() {
        $('gift-preview').dataset.design=diseno.value;
        $('gift-preview-message').textContent=sucreRegalos.mensajes[mensaje.value];
        $('gift-preview-amount').textContent=fmt.format(Number(importe.value));
    }
    function mostrar() {
        const tarjetas=sucreRegalos.leer();
        lista.replaceChildren();
        $('gift-empty').hidden=!!tarjetas.length;
        borrar.hidden=!tarjetas.some(r=>r.saldo===0);
        for(const r of tarjetas) {
            const fila=document.createElement('article');
            fila.className='gift-row';
            const info=document.createElement('div');
            const h=document.createElement('h3');
            h.textContent=sucreRegalos.mensajes[r.mensaje];
            const saldo=document.createElement('p');
            const etiqueta=document.createElement('span');
            etiqueta.textContent='Saldo disponible';
            const valor=document.createElement('strong');
            valor.textContent=fmt.format(r.saldo);
            saldo.append(etiqueta,document.createTextNode(' · '),valor,document.createTextNode(' / '+fmt.format(r.importe)));
            info.append(h,saldo);
            const acciones=document.createElement('div');
            acciones.className='gift-code-actions';
            const campo=document.createElement('input');
            campo.readOnly=true;
            campo.value=r.codigo;
            campo.setAttribute('aria-label','Código de tarjeta');
            const copiar=document.createElement('button');
            copiar.type='button';
            copiar.className='login-button';
            copiar.textContent='Copiar código';
            copiar.addEventListener('click',async()=>{
                try {
                    if (!navigator.clipboard?.writeText) throw new Error('clipboard');
                    await navigator.clipboard.writeText(r.codigo);
                    historialEstado.textContent='Código copiado.';
                } catch {
                    campo.focus(); campo.select();
                    historialEstado.textContent='Código seleccionado. Usa Ctrl + C para copiarlo.';
                }
            });
            acciones.append(campo,copiar);
            fila.append(info,acciones);
            lista.append(fila);
        }
    }
    borrar.addEventListener('click',()=>{
        if (!sucreRegalos.borrarAgotadas()) {
            historialEstado.textContent='No se pudieron eliminar las tarjetas.';
            return;
        }
        mostrar();
        historialEstado.textContent='Tarjetas sin saldo eliminadas.';
        historialEstado.tabIndex=-1;
        historialEstado.focus();
    });
    for(const campo of [importe,diseno,mensaje]) campo.addEventListener('change',preview);
    $('gift-form').addEventListener('submit',e=>{
        e.preventDefault();
        const r=sucreRegalos.crear(Number(importe.value),diseno.value,mensaje.value);
        if(r.tarjeta){
            estado.textContent='¡Tarjeta creada! Encuentra su código en Mis tarjetas.';
            mostrar();
        } else {
            estado.textContent=r.error==='limite'?'Has alcanzado el límite de 50 tarjetas de prueba. Elimina las tarjetas sin saldo.':'No se pudo generar la tarjeta.';
        }
    });
    window.addEventListener('storage',e=>{if(e.key===sucreRegalos.clave||e.key===null)mostrar();});
    window.addEventListener('pageshow',()=>mostrar());
    $('gift-create').disabled=false;
    preview(); mostrar();
})();

/* ==================================================
   CLUB SUCRÉ — interfaz
   ================================================== */
(() => {
    function enlace(destino, antes=null) {
        if(!destino || destino.querySelector('a[href="club.html"]'))return;
        const a=document.createElement('a');
        a.href='club.html';a.textContent='Club Sucré';
        destino.insertBefore(a,antes);
    }
    document.querySelectorAll('.footer-grid > div').forEach(grupo=>{
        if(grupo.querySelector('h3')?.textContent.trim()==='Tu cuenta')enlace(grupo);
    });
    const cuenta=document.querySelector('.account-dropdown');
    enlace(cuenta,cuenta?.lastElementChild || null);
    const perfil=document.querySelector('#profile .profile-intro');
    if(perfil && !perfil.querySelector('a[href="club.html"]')) {
        const a=document.createElement('a');
        a.href='club.html';a.className='login-button profile-club-link';a.textContent='Ver Club Sucré ↗';
        perfil.append(a);
    }
    const root=document.querySelector('#club-page');
    if(!root)return;
    const $=id=>root.querySelector('#'+id);
    const fechas=new Intl.DateTimeFormat('es-CL',{dateStyle:'short',timeStyle:'short'});
    const niveles={eclat:'Éclat',ambre:'Ambre',or:'Or'};
    const boton=$('club-redeem'), lista=$('club-vouchers'), historial=$('club-history');
    const estado=$('club-status'), voucherStatus=$('club-voucher-status');
    // Reinicio exclusivo de los datos locales de demostración del club.
    const reinicio=document.createElement('button');
    reinicio.type='button';
    reinicio.className='login-button club-reset';
    reinicio.textContent='Reiniciar';
    const barra=document.createElement('div');
    barra.className='club-reset-bar';
    barra.append(reinicio);
    const aviso=document.createElement('p');
    aviso.className='club-status club-reset-status';
    aviso.setAttribute('role','status');
    barra.append(aviso);
    const hero=root.querySelector('.club-hero');
    if(hero) hero.prepend(barra); else root.prepend(barra);
    reinicio.addEventListener('click',()=>{
        if(!sucrePerfil.activo())return;
        const i=Math.max(0,['es','fr','en'].indexOf(document.documentElement.lang));
        if(!window.confirm(['¿Reiniciar el Club Sucré? Se borrarán los puntos, el nivel, las recompensas y el historial del club de este navegador.','Réinitialiser le Club Sucré ? Les points, le niveau, les récompenses et l’historique seront effacés de ce navigateur.','Reset Club Sucré? Points, tier, rewards and club history will be erased from this browser.'][i]))return;
        if(!sucreClub.reiniciar()) { aviso.textContent='No se pudo reiniciar el club.'; return; }
        try { if(sucreClub.esCodigo(localStorage.getItem(sucreCupones.clave))) sucreCupones.quitar(); } catch {}
        estado.textContent=''; voucherStatus.textContent='';
        aviso.textContent='Club reiniciado.';
        mostrar();
    });
    function mostrar() {
        const activa=sucrePerfil.activo();
        barra.hidden=!activa;
        $('club-guest').hidden=activa;
        $('club-content').hidden=!activa;
        if(!activa)return;
        const d=sucreClub.leer(), nivel=sucreClub.nivel(d.historicos);
        $('club-points').textContent=String(d.puntos);
        $('club-earned').textContent=String(d.historicos);
        $('club-level').textContent=niveles[nivel];
        $('club-progress').value=Math.min(d.historicos,500);
        root.querySelectorAll('[data-level]').forEach(el=>{
            if(el.dataset.level===nivel)el.setAttribute('aria-current','true');
            else el.removeAttribute('aria-current');
        });
        boton.disabled=d.puntos<sucreClub.costo;
        lista.replaceChildren();
        $('club-vouchers-empty').hidden=!!d.cupones.length;
        for(const c of d.cupones) {
            const fila=document.createElement('article');
            fila.className='club-voucher';
            const info=document.createElement('div');
            const codigo=document.createElement('strong');
            codigo.textContent=c.codigo;
            const detalle=document.createElement('p');
            detalle.textContent=c.usado?'Utilizada':'Recompensa disponible';
            info.append(codigo,detalle);
            fila.append(info);
            if(!c.usado) {
                const acciones=document.createElement('div');
                acciones.className='club-voucher-actions';
                const copiar=document.createElement('button');
                copiar.type='button';copiar.className='login-button';copiar.textContent='Copiar código';
                copiar.addEventListener('click',async()=>{
                    try {
                        if(!navigator.clipboard?.writeText)throw new Error('clipboard');
                        await navigator.clipboard.writeText(c.codigo);
                        voucherStatus.textContent='Código copiado.';
                    } catch {
                        voucherStatus.textContent='Puedes copiar el código manualmente.';
                    }
                });
                const usar=document.createElement('button');
                usar.type='button';usar.className='button';usar.textContent='Aplicar código';
                usar.addEventListener('click',()=>{
                    if(sucreCupones.aplicar(c.codigo)==='aplicado') location.href='pedido.html';
                    else {voucherStatus.textContent='No se pudo aplicar la recompensa.';mostrar();}
                });
                acciones.append(copiar,usar);
                fila.append(acciones);
            }
            lista.append(fila);
        }
        historial.replaceChildren();
        $('club-history-empty').hidden=!!d.movimientos.length;
        for(const m of d.movimientos) {
            const fila=document.createElement('div');fila.className='club-history-row';
            const info=document.createElement('div');
            const nombre=document.createElement('strong');
            nombre.textContent=m.tipo==='pedido'?'Pedido confirmado':'Canje de recompensa';
            const fecha=document.createElement('small');
            fecha.textContent=fechas.format(new Date(m.fecha));
            const puntos=document.createElement('strong');
            puntos.className='club-history-points';
            puntos.textContent=(m.puntos>0?'+':'−')+Math.abs(m.puntos);
            info.append(nombre,fecha);fila.append(info,puntos);historial.append(fila);
        }
    }
    boton.addEventListener('click',()=>{
        const r=sucreClub.canjear();
        if (r.codigo) {
            estado.textContent='¡Recompensa creada! Consulta Mis recompensas.';
            mostrar();
        } else {
            estado.textContent=r.error==='puntos'?'No tienes suficientes puntos.':'No se pudo canjear la recompensa.';
            mostrar();
        }
    });
    window.addEventListener('storage',e=>{
        if([sucreClub.clave,'sucreDemoSesion','sucreDemoPerfil',null].includes(e.key))mostrar();
    });
    window.addEventListener('pageshow',mostrar);
    mostrar();
})();

/* ==================================================
   COMPARADOR — selección local de hasta tres productos.
   No añade productos al carrito ni inventa ingredientes o precios.
   ================================================== */
const sucreComparador = (() => {
    const clave='sucreCherryComparador';
    const limite=3;
    const categorias={pasteles:'Pasteles',cupcakes:'Cupcakes',eclairs:'Éclairs',boulangerie:'Boulangerie',sorpresas:'Cajas sorpresa',temporada:'De temporada',ediciones:'Ediciones especiales'};
    function fotoSegura(valor) {
        if(typeof valor!=='string'||valor.length>300)return '';
        try {
            const ruta=decodeURIComponent(valor);
            return /^img\/[^?#\\]+\.(png|jpe?g|webp|avif|gif|svg)$/i.test(ruta) &&
                !ruta.split('/').some(s=>s==='..'||s==='.') ? valor : '';
        } catch {return '';}
    }
    const texto=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
    function validar(p) {
        if(!p||!Object.hasOwn(products,p.id))return null;
        return {
            id:p.id,nombre:products[p.id],imagen:fotoSegura(p.imagen),
            precio:sucreAdminCatalogo.precioValido(p.precio)?p.precio:null,
            pack:Number.isInteger(p.pack)&&p.pack>=1&&p.pack<=100?p.pack:1,
            descripcion:texto(p.descripcion,1000),ingredientes:texto(p.ingredientes,1000),alergenos:texto(p.alergenos,1000)
        };
    }
    function leer() {
        try {
            const d=JSON.parse(localStorage.getItem(clave));
            const ids=new Set();
            return Array.isArray(d)?d.map(validar).filter(p=>{
                if(!p||ids.has(p.id))return false;
                ids.add(p.id);return true;
            }).slice(0,limite):[];
        } catch{return [];}
    }
    function guardar(d) {
        try{localStorage.setItem(clave,JSON.stringify(d));return true;}catch{return false;}
    }
    function extraer(tarjeta,id) {
        const base=Number(tarjeta.dataset.precioBase);
        const precio=tarjeta.hasAttribute('data-precio-base')&&sucreAdminCatalogo.precioValido(base)
            ?base:sucreCatalogo.precio(tarjeta.querySelector('.price')?.textContent);
        // La primera descripción es la del catálogo; no se incluyen etiquetas dinámicas.
        const descripcion=tarjeta.querySelector('.product-info p:not(.price):not(.editor-note)');
        return validar({id,imagen:tarjeta.querySelector('.product-visual img')?.getAttribute('src')||'',
            precio,pack:Number(tarjeta.dataset.unidadesBandeja||1),
            descripcion:descripcion?.dataset.sucreOriginalTexto||descripcion?.textContent||'',
            ingredientes:tarjeta.dataset.ingredientes||'',alergenos:tarjeta.dataset.alergenos||''});
    }
    function alternar(p) {
        const d=leer();
        if(d.some(x=>x.id===p?.id))return guardar(d.filter(x=>x.id!==p.id))?'quitado':'error';
        const valido=validar(p);
        if(!valido)return 'error';
        if(d.length>=limite)return 'limite';
        return guardar([...d,valido])?'añadido':'error';
    }
    function quitar(id) {return guardar(leer().filter(p=>p.id!==id));}
    function limpiar() {return guardar([]);}
    function enlace(id){const cat=id.split('-')[0];return cat+'.html?detalle='+encodeURIComponent(id)+'#producto-'+id;}
    return {clave,limite,categorias,leer,extraer,alternar,quitar,limpiar,enlace};
})();

(() => {
    // Acceso global desde el pie. En los catálogos, barra y botón por producto.
    document.querySelectorAll('.footer-grid > div').forEach(grupo=>{
        if(grupo.querySelector('h3')?.textContent.trim()!=='Colecciones'||grupo.querySelector('a[href="comparador.html"]'))return;
        const a=document.createElement('a');a.href='comparador.html';a.textContent='Comparador';grupo.append(a);
    });
    const tarjetas=[...document.querySelectorAll('.product-grid .product[data-search-key]')].filter(t=>!t.dataset.searchKey.startsWith('complementos-'));
    if(tarjetas.length){
        const barra=document.createElement('div');
        barra.className='compare-bar';
        barra.innerHTML='<div><strong>Comparador</strong><span id="compare-selection-count"></span></div><a class="login-button" href="comparador.html">Ver comparación ↗</a><p class="compare-bar-status" role="status"></p>';
        document.querySelector('.product-grid').before(barra);
        const aviso=barra.querySelector('.compare-bar-status');
        let tiempoAviso;
        const botones=[];
        function actualizar(){
            const ids=new Set(sucreComparador.leer().map(p=>p.id));
            barra.querySelector('#compare-selection-count').textContent=ids.size+' / 3';
            for(const {boton,id} of botones){
                const activo=ids.has(id);
                boton.setAttribute('aria-pressed',String(activo));
                boton.textContent=activo?'✓ En comparación':'Comparar';
            }
        }
        for(const tarjeta of tarjetas){
            const id=tarjeta.dataset.searchKey;
            if(!Object.hasOwn(products,id))continue;
            const info=tarjeta.querySelector('.product-info');
            if(!info)continue;
            const boton=document.createElement('button');
            boton.type='button';boton.className='compare-toggle login-button';
            boton.addEventListener('click',()=>{
                const resultado=sucreComparador.alternar(sucreComparador.extraer(tarjeta,id));
                aviso.textContent=resultado==='limite'?'Puedes comparar hasta tres productos. Quita uno antes de añadir otro.'
                    :resultado==='añadido'?'Producto añadido al comparador.'
                    :resultado==='quitado'?'Producto quitado del comparador.':'No se pudo guardar la selección.';
                clearTimeout(tiempoAviso);
                tiempoAviso=setTimeout(()=>{aviso.textContent='';},3500);
                actualizar();
            });
            info.append(boton);botones.push({boton,id});
        }
        window.addEventListener('storage',e=>{if(e.key===sucreComparador.clave||e.key===null)actualizar();});
        window.addEventListener('pageshow',actualizar);
        actualizar();
    }

    const root=document.querySelector('#compare-page');
    if(!root)return;
    const $=id=>root.querySelector('#'+id);
    const grid=$('compare-grid'),status=$('compare-status'),clear=$('compare-clear');
    const carga=document.createElement('p');
    carga.className='compare-status';
    carga.setAttribute('role','status');
    carga.hidden=true;
    grid.before(carga);
    const confirmacion=$('compare-confirm');
    const datosLive=new Map();
    const fmt=sucreFormatoCLP;
    function cerrarConfirmacion(foco=false){
        confirmacion.hidden=true;
        if(foco&&!clear.hidden)clear.focus();
    }
    clear.addEventListener('click',()=>{confirmacion.hidden=false;$('compare-cancel').focus();});
    $('compare-cancel').addEventListener('click',()=>cerrarConfirmacion(true));
    confirmacion.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();cerrarConfirmacion(true);}});
    $('compare-yes').addEventListener('click',()=>{
        if(!sucreComparador.limpiar()){status.textContent='No se pudo guardar la selección.';return;}
        cerrarConfirmacion();mostrar();
        status.textContent='Comparador vacío.';status.tabIndex=-1;status.focus();
    });
    function mostrar(){
        const datos=sucreComparador.leer();
        clear.hidden=!datos.length;$('compare-empty').hidden=!!datos.length;
        if(!datos.length)cerrarConfirmacion();
        grid.replaceChildren();
        const cambios=sucreAdminCatalogo.leer();
        for(const original of datos){
            const p=datosLive.get(original.id)||original;
            const cat=p.id.split('-')[0],stock=sucreCatalogo.estado(p.id);
            const precio=cambios[p.id]?.precio??p.precio;
            const card=document.createElement('article');card.className='compare-card';
            const foto=document.createElement('div');foto.className='compare-photo';
            const placeholder=document.createElement('span');placeholder.textContent='✦';placeholder.setAttribute('aria-hidden','true');foto.append(placeholder);
            if(p.imagen){
                const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';
                img.addEventListener('error',()=>img.remove(),{once:true});img.src=p.imagen;foto.append(img);
            }
            const cuerpo=document.createElement('div');cuerpo.className='compare-card-info';
            const categoria=document.createElement('span');categoria.className='eyebrow';categoria.textContent=sucreComparador.categorias[cat];
            const nombre=document.createElement('h2');nombre.textContent=p.nombre;
            const disponibilidad=document.createElement('span');
            disponibilidad.className='stock-label stock-'+stock;
            disponibilidad.textContent=sucreCatalogo.etiquetas[stock];
            const valor=document.createElement('strong');valor.className='compare-price';
            valor.textContent=precio===null?'Consultar precio':fmt.format(precio);
            const detalles=document.createElement('dl');
            const presentacion=p.pack>1?p.pack+' unidades por bandeja':cat==='sorpresas'?'Caja':'Pieza individual';
            for(const [etiqueta,dato] of [
                ['Presentación',presentacion],['Descripción',p.descripcion||'Información por confirmar.'],
                ['Ingredientes',p.ingredientes||'Información por confirmar.'],
                ['Alérgenos',p.alergenos||'Consulta antes de comprar.']
            ]){
                const dt=document.createElement('dt'),dd=document.createElement('dd');
                dt.textContent=etiqueta;dd.textContent=dato;detalles.append(dt,dd);
            }
            const acciones=document.createElement('div');acciones.className='compare-actions';
            const a=document.createElement('a');a.href=sucreComparador.enlace(p.id);a.className='button';a.textContent='Ver producto ↗';
            const quitar=document.createElement('button');quitar.type='button';quitar.className='login-button';quitar.textContent='Quitar';
            quitar.addEventListener('click',()=>{
                if(sucreComparador.quitar(p.id)){mostrar();status.textContent='Producto quitado del comparador.';}
                else status.textContent='No se pudo guardar la selección.';
                status.tabIndex=-1;status.focus();
            });
            acciones.append(a,quitar);cuerpo.append(categoria,nombre,disponibilidad,valor,detalles,acciones);
            card.append(foto,cuerpo);grid.append(card);
        }
        grid.dataset.count=String(datos.length);
    }
    // Con Live Server se leen los datos originales de cada página; sin servidor
    // se utiliza la información de la última selección, más los cambios de admin.
    let revision=0;
    async function refrescar(){
        const actual=++revision;
        const ids=sucreComparador.leer().map(p=>p.id);
        datosLive.clear();mostrar();
        carga.hidden=!ids.length;
        carga.textContent=ids.length?'Consultando el catálogo actual…':'';
        sucreCarga.marcar(carga,!!ids.length,grid);
        const nuevos=new Map();
        await Promise.all([...new Set(ids.map(id=>id.split('-')[0]))].map(async cat=>{
            try{
                const r=await fetch(cat+'.html',{signal:AbortSignal.timeout(4000)});
                if(!r.ok)return;
                const doc=new DOMParser().parseFromString(await r.text(),'text/html');
                doc.querySelectorAll('.product-grid .product').forEach((tarjeta,i)=>{
                    const id=sucreCatalogo.claveTarjeta(tarjeta,cat,i);
                    if(ids.includes(id)){
                        const p=sucreComparador.extraer(tarjeta,id);
                        if(p)nuevos.set(id,p);
                    }
                });
            }catch{}
        }));
        if(actual!==revision)return;
        sucreCarga.marcar(carga,false,grid);
        carga.hidden=true;carga.textContent='';
        for(const [id,p] of nuevos)datosLive.set(id,p);
        const focoActivo=grid.contains(document.activeElement);
        if(!focoActivo)mostrar();
        const faltan=sucreComparador.leer().some(p=>!nuevos.has(p.id));
        if(faltan && !status.textContent)status.textContent='Algunos datos corresponden a la última selección. Consulta el producto original para confirmarlos.';
    }
    window.addEventListener('storage',e=>{
        if(e.key===sucreComparador.clave||e.key===null)refrescar();
        else if(e.key===sucreAdminCatalogo.clave)mostrar();
    });
    window.addEventListener('pageshow',e=>{if(e.persisted)refrescar();});
    refrescar();
})();

/* ==================================================
   CALENDARIO DE EVENTOS
   Fechas anuales ilustrativas; no realiza reservas ni pedidos.
   ================================================== */
const sucreCalendario = (() => {
    // mes, día, título, descripción (ES / FR / EN), colección relacionada.
    const eventos = [
        [1, 1, ['Año Nuevo','Nouvel An','New Year'], ['Una selección para comenzar el año con algo dulce.','Une sélection pour commencer l’année en douceur.','A sweet selection to start the year.'], 'pasteles.html'],
        [2, 14, ['Saint-Valentin','Saint-Valentin','Valentine’s Day'], ['Chocolate, cerezas y delicadas creaciones de la edición especial.','Chocolat, cerises et créations délicates de l’édition spéciale.','Chocolate, cherries and delicate special-edition creations.'], 'ediciones.html#valentin'],
        [3, 20, ['Printemps','Printemps','Spring collection'], ['Presentación de la colección floral de inspiración francesa.','Présentation de la collection florale d’inspiration française.','Discover the French-inspired floral collection.'], 'ediciones.html#primavera'],
        [6, 12, ['Anniversaire Sucré','Anniversaire Sucré','Sucré anniversary'], ['Celebración ilustrativa de la maison y sus creaciones más especiales.','Célébration illustrative de la maison et de ses créations.','An illustrative celebration of the maison and its special creations.'], 'ediciones.html#aniversario'],
        [10, 1, ['La journée du café','La journée du café','Coffee day'], ['Descubre nuestras propuestas de café y sus acompañamientos.','Découvrez nos cafés et leurs accompagnements.','Discover our coffee menu and pastries.'], 'carta.html'],
        [12, 1, ['Collection de Noël','Collection de Noël','Christmas collection'], ['Presentación de las creaciones de temporada navideña.','Présentation des créations de Noël.','Discover the seasonal Christmas creations.'], 'temporada.html'],
        [12, 24, ['Nochebuena','Réveillon de Noël','Christmas Eve'], ['Una selección de dulces para compartir en las fiestas.','Une sélection de douceurs pour les fêtes.','A selection of festive sweets to share.'], 'temporada.html']
    ];
    const clave = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    const mes = (a,m) => new Date(a,m,1,12);
    const dias = (a,m) => new Date(a,m+1,0,12).getDate();
    const inicio = (a,m) => (mes(a,m).getDay()+6)%7; // lunes = 0
    function delMes(a,m) {
        return eventos.filter(e=>e[0]===m+1).map(e=>({fecha:new Date(a,m,e[1],12),titulo:e[2],descripcion:e[3],ruta:e[4]}));
    }
    function proximos(hoy,cantidad=3) {
        const a=hoy.getFullYear();
        return [a,a+1].flatMap(anio=>Array.from({length:12},(_,m)=>delMes(anio,m)).flat())
            .filter(e=>clave(e.fecha)>=clave(hoy)).sort((x,y)=>x.fecha-y.fecha).slice(0,cantidad);
    }
    return {clave,mes,dias,inicio,delMes,proximos};
})();

(() => {
    // Enlaces automáticos: no hay que reemplazar los demás HTML.
    for(const grupo of document.querySelectorAll('.footer-grid > div')){
        if(grupo.querySelector('h3')?.textContent.trim()!=='La maison'||grupo.querySelector('a[href="calendario.html"]'))continue;
        const a=document.createElement('a');a.href='calendario.html';a.textContent='Calendario de eventos';grupo.append(a);
    }
    const navegacion=document.querySelector('.edition-jump');
    if(navegacion&&!navegacion.querySelector('a[href="calendario.html"]')){
        const a=document.createElement('a');a.href='calendario.html';a.textContent='Calendario de eventos ↗';navegacion.append(a);
    }
    const root=document.querySelector('#sucre-calendar');
    if(!root)return;
    const C=sucreCalendario;
    const ahora=new Date();
    const hoy=new Date(ahora.getFullYear(),ahora.getMonth(),ahora.getDate(),12);
    let vista=C.mes(hoy.getFullYear(),hoy.getMonth());
    let elegido=null;
    let idioma=-1;
    const traducciones={
        previo:['Mes anterior','Mois précédent','Previous month'],
        siguiente:['Mes siguiente','Mois suivant','Next month'],
        hoy:['Hoy','Aujourd’hui','Today'],
        evento:['Evento programado','Événement prévu','Scheduled event'],
        mes:['Eventos del mes','Événements du mois','Events this month'],
        dia:['Eventos del día','Événements du jour','Events on this day'],
        vacio:['No hay eventos programados este mes.','Aucun événement prévu ce mois-ci.','No events scheduled this month.'],
        vacioDia:['No hay eventos programados para este día.','Aucun événement prévu ce jour-là.','No events scheduled on this day.'],
        todos:['Ver todo el mes','Voir tout le mois','View entire month'],
        proximos:['Próximas celebraciones','Prochaines célébrations','Upcoming celebrations'],
        coleccion:['Ver colección ↗','Découvrir la collection ↗','View collection ↗']
    };
    const lenguas=['es','fr','en'],locales=['es-CL','fr-FR','en-GB'];
    const t=k=>traducciones[k][idioma];
    const formato=(d,op)=>new Intl.DateTimeFormat(locales[idioma],op).format(d);
    const crear=(tag,clase,texto)=>{
        const e=document.createElement(tag);
        if(clase)e.className=clase;
        if(texto!==undefined)e.textContent=texto;
        return e;
    };
    const boton=(clase,texto,accion,etiqueta)=>{
        const b=crear('button',clase,texto);b.type='button';
        if(etiqueta)b.setAttribute('aria-label',etiqueta);
        b.addEventListener('click',accion);return b;
    };
    function cambiarMes(delta){
        vista=C.mes(vista.getFullYear(),vista.getMonth()+delta);elegido=null;render(delta<0?'calendar-prev':'calendar-next');
    }
    function elegir(d){
        elegido=C.clave(d);vista=C.mes(d.getFullYear(),d.getMonth());render('calendar-day-'+elegido);
    }
    function tarjeta(e,mostrarAnio=false){
        const item=crear('article','calendar-event');
        const fecha=crear('time','calendar-event-date',formato(e.fecha,{day:'numeric',month:'short'}));
        fecha.dateTime=C.clave(e.fecha);
        if(mostrarAnio)fecha.append(crear('small','calendar-event-year',String(e.fecha.getFullYear())));
        const contenido=crear('div','calendar-event-copy');
        contenido.append(crear('h3','',e.titulo[idioma]),crear('p','',e.descripcion[idioma]));
        const link=crear('a','calendar-event-link',t('coleccion'));link.href=e.ruta;
        contenido.append(link);item.append(fecha,contenido);return item;
    }
    function render(foco){
        const a=vista.getFullYear(),m=vista.getMonth();
        const eventos=C.delMes(a,m);
        const fechas=new Set(eventos.map(e=>C.clave(e.fecha)));
        const calendario=crear('section','calendar-panel calendar-month');
        const cab=crear('div','calendar-controls');
        const prev=boton('login-button calendar-arrow','‹',()=>cambiarMes(-1),t('previo'));prev.id='calendar-prev';
        const next=boton('login-button calendar-arrow','›',()=>cambiarMes(1),t('siguiente'));next.id='calendar-next';
        const titulo=crear('h2','calendar-month-title',formato(vista,{month:'long',year:'numeric'}));
        const reset=boton('login-button calendar-today',t('hoy'),()=>{vista=C.mes(hoy.getFullYear(),hoy.getMonth());elegido=C.clave(hoy);render('calendar-day-'+elegido);});
        cab.append(prev,titulo,next);
        const herramientas=crear('div','calendar-tools');
        const leyenda=crear('span','calendar-legend');leyenda.append(crear('i','calendar-dot'),document.createTextNode(t('evento')));
        herramientas.append(leyenda,reset);
        const grid=crear('div','calendar-days');
        const lunes=new Date(2024,0,1,12);
        for(let i=0;i<7;i++){
            const d=new Date(lunes);d.setDate(lunes.getDate()+i);
            const dia=crear('span','calendar-weekday',formato(d,{weekday:'short'}));
            dia.title=formato(d,{weekday:'long'});grid.append(dia);
        }
        for(let i=0;i<C.inicio(a,m);i++){
            const blanco=crear('span','calendar-blank');blanco.setAttribute('aria-hidden','true');grid.append(blanco);
        }
        for(let i=1;i<=C.dias(a,m);i++){
            const d=new Date(a,m,i,12),key=C.clave(d);
            const evento=fechas.has(key);
            const b=boton('calendar-day',String(i),()=>elegir(d),formato(d,{dateStyle:'full'})+(evento?' · '+t('evento'):''));
            b.id='calendar-day-'+key;b.setAttribute('aria-pressed',String(key===elegido));
            if(key===C.clave(hoy))b.setAttribute('aria-current','date');
            if(evento){b.classList.add('has-event');b.append(crear('span','calendar-dot'));}
            // Flechas de teclado: avanzan días, incluso entre meses.
            b.addEventListener('keydown',e=>{
                const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
                if(delta===undefined)return;
                e.preventDefault();const destino=new Date(d);destino.setDate(d.getDate()+delta);elegir(destino);
            });
            grid.append(b);
        }
        const relleno=(7-(C.inicio(a,m)+C.dias(a,m))%7)%7;
        for(let i=0;i<relleno;i++){const blanco=crear('span','calendar-blank');blanco.setAttribute('aria-hidden','true');grid.append(blanco);}
        calendario.append(cab,herramientas,grid);
        const agenda=crear('section','calendar-panel calendar-agenda');
        const tituloAgenda=crear('h2','',elegido?t('dia'):t('mes'));
        const estado=crear('p','calendar-agenda-date',elegido?formato(new Date(a,m,Number(elegido.slice(-2)),12),{dateStyle:'long'}):formato(vista,{month:'long',year:'numeric'}));
        const lista=crear('div','calendar-event-list');
        lista.setAttribute('aria-live','polite');
        const filtrados=elegido?eventos.filter(e=>C.clave(e.fecha)===elegido):eventos;
        if(filtrados.length)filtrados.forEach(e=>lista.append(tarjeta(e)));
        else lista.append(crear('p','calendar-empty',t(elegido?'vacioDia':'vacio')));
        agenda.append(tituloAgenda,estado,lista);
        if(elegido){
            const todos=boton('login-button',t('todos'),()=>{elegido=null;render('calendar-prev');});
            agenda.append(todos);
        }
        const columnas=crear('div','calendar-layout');columnas.append(calendario,agenda);
        const siguientes=crear('section','calendar-upcoming');
        siguientes.append(crear('h2','',t('proximos')));
        const tarjetas=crear('div','calendar-upcoming-grid');
        C.proximos(hoy).forEach(e=>tarjetas.append(tarjeta(e,true)));
        siguientes.append(tarjetas);
        root.replaceChildren(columnas,siguientes);
        if(foco)document.getElementById(foco)?.focus({preventScroll:true});
    }
    function actualizarIdioma(){
        const nuevo=lenguas.indexOf(document.documentElement.lang);
        const i=nuevo<0?0:nuevo;
        if(i===idioma)return;
        idioma=i;
        render(root.contains(document.activeElement)?document.activeElement.id:null);
        root.setAttribute('aria-label',['Calendario de eventos','Calendrier des événements','Events calendar'][i]);
    }
    actualizarIdioma();
    new MutationObserver(actualizarIdioma).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

/* ==================================================
   CENTRO DE NOTIFICACIONES
   Avisos locales de demostración, sin permisos ni notificaciones externas.
   ================================================== */
const sucreNotificaciones = (() => {
    const clave='sucreCherryNotificacionesLeidas';
    const MAX=1000;
    let memoria=[];
    let soloMemoria=false;
    function leer(){
        if(soloMemoria)return new Set(memoria);
        try{
            const d=JSON.parse(localStorage.getItem(clave));
            memoria=Array.isArray(d)?d.filter(x=>typeof x==='string'&&x.length<=250).slice(-MAX):[];
        }catch{}
        return new Set(memoria);
    }
    function marcar(ids){
        const leidas=leer();
        ids.filter(id=>typeof id==='string'&&id.length<=250).forEach(id=>leidas.add(id));
        memoria=[...leidas].slice(-MAX);
        try{localStorage.setItem(clave,JSON.stringify(memoria));soloMemoria=false;return true;}
        catch{soloMemoria=true;return false;}
    }
    function avisos(ahora=new Date()){
        const resultado=[];
        const limite=new Date(ahora);limite.setDate(limite.getDate()+14);
        const reciente=new Date(ahora);reciente.setDate(reciente.getDate()-30);
        // Estado actual de cada pedido; no se muestran pedidos de un perfil cerrado.
        if(sucrePerfil.activo()){
            for(const p of sucrePerfil.pedidos()){
                const etapa=sucrePerfil.etapasPedido.find(e=>e.id===p.estado);
                const fecha=new Date(p.historialEstados?.[p.estado]??p.fecha);
                if(!etapa||!Number.isFinite(fecha.getTime())||fecha<reciente||p.id.length>120)continue;
                resultado.push({id:'pedido:'+p.id+':'+p.estado,tipo:'pedido',estado:p.estado,fecha,ruta:'perfil.html#pedidos'});
            }
        }
        // Las reservas son simulaciones locales, sin datos de contacto.
        for(const r of sucreReservas.leer()){
            const fecha=new Date(r.fecha+'T'+r.hora+':00');
            if(fecha<ahora)continue;
            resultado.push({id:'reserva:'+r.id+':'+(r.cancelada?'cancelada':'confirmada'),
                tipo:'reserva',estado:r.cancelada?'cancelada':'confirmada',fecha,ruta:'reservas.html#mis-reservas'});
        }
        // Avisos de eventos desde el calendario compartido, sin duplicar fechas.
        for(const e of sucreCalendario.proximos(ahora,15)){
            if(sucreCalendario.clave(e.fecha)>sucreCalendario.clave(limite))continue;
            resultado.push({id:'evento:'+sucreCalendario.clave(e.fecha)+':'+e.ruta,
                tipo:'evento',titulo:e.titulo,fecha:e.fecha,ruta:'calendario.html'});
        }
        // Pedido más reciente primero; reservas y eventos próximos según fecha.
        resultado.sort((a,b)=>{
            const grupos={pedido:0,reserva:1,evento:2};
            return grupos[a.tipo]-grupos[b.tipo]||(a.tipo==='pedido'?b.fecha-a.fecha:a.fecha-b.fecha);
        });
        const ids=new Set();
        return resultado.filter(n=>{if(ids.has(n.id))return false;ids.add(n.id);return true;});
    }
    return {clave,leer,marcar,avisos};
})();

(() => {
    const cuenta=document.querySelector('.header .nav-wrap > .account');
    // No modificar la carta con navegación propia ni el panel administrativo.
    if(!cuenta?.querySelector('.account-menu')||cuenta.querySelector('.notification-center')||document.querySelector('.admin-page, #admin-demo'))return;
    const N=sucreNotificaciones;
    const textos={
        titulo:['Notificaciones','Notifications','Notifications'],
        todas:['Todas','Toutes','All'],
        nuevas:['Sin leer','Non lues','Unread'],
        marcarTodas:['Marcar todas como leídas','Tout marquer comme lu','Mark all as read'],
        marcar:['Marcar como leída','Marquer comme lue','Mark as read'],
        cerrar:['Cerrar notificaciones','Fermer les notifications','Close notifications'],
        vacio:['No tienes notificaciones.','Vous n’avez aucune notification.','You have no notifications.'],
        vacioNuevas:['Estás al día. No hay avisos sin leer.','Vous êtes à jour. Aucun avis non lu.','You’re all caught up. No unread notifications.'],
        nota:['Avisos de demostración, guardados en este navegador.','Avis de démonstration, enregistrés dans ce navigateur.','Demo notifications, stored in this browser.'],
        fallo:['Los avisos se marcaron temporalmente; el navegador no permitió guardarlos.','Les avis sont lus temporairement ; le navigateur n’a pas autorisé leur enregistrement.','Notifications were marked temporarily; the browser did not allow saving.'],
        todasListas:['Todas las notificaciones están leídas.','Toutes les notifications sont lues.','All notifications are read.'],
        lista:['Notificación leída.','Notification lue.','Notification read.'],
        abrir:['Ver detalles ↗','Voir les détails ↗','View details ↗'],
        pedido:['Pedido de prueba','Commande de démonstration','Demo order'],
        confirmado:['Pedido confirmado','Commande confirmée','Order confirmed'],
        preparacion:['Pedido en preparación','Commande en préparation','Order in preparation'],
        listo:['Pedido listo para recoger','Commande prête à retirer','Order ready for pickup'],
        finalizado:['Pedido finalizado','Commande terminée','Order completed'],
        reserva:['Reserva de prueba','Réservation de démonstration','Demo reservation'],
        confirmada:['Reserva confirmada','Réservation confirmée','Reservation confirmed'],
        cancelada:['Reserva cancelada','Réservation annulée','Reservation cancelled'],
        evento:['Próxima celebración','Prochaine célébration','Upcoming celebration']
    };
    const locales=['es-CL','fr-FR','en-GB'];
    let idioma=0,filtro='todas';
    const t=k=>textos[k][idioma];
    const crear=(tag,clase,contenido)=>{
        const e=document.createElement(tag);
        if(clase)e.className=clase;
        if(contenido!==undefined)e.textContent=contenido;
        return e;
    };
    const btn=(clase,contenido,evento)=>{
        const b=crear('button',clase,contenido);b.type='button';b.addEventListener('click',evento);return b;
    };
    const wrapper=crear('div','notification-center');
    const abrir=btn('notification-toggle','',()=>panel.hidden?mostrar():cerrar(false));
    abrir.setAttribute('aria-expanded','false');
    abrir.setAttribute('aria-controls','sucre-notification-panel');
    abrir.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>';
    const contador=crear('span','notification-count');
    contador.setAttribute('aria-hidden','true');contador.hidden=true;abrir.append(contador);
    const panel=crear('section','notification-panel');panel.id='sucre-notification-panel';panel.hidden=true;
    panel.setAttribute('aria-labelledby','sucre-notification-title');
    const cab=crear('div','notification-head');
    const titulo=crear('h2','');titulo.id='sucre-notification-title';
    const x=btn('notification-close','×',()=>cerrar(true));
    cab.append(titulo,x);
    const herramientas=crear('div','notification-tools');
    const filtros=crear('div','notification-filters');filtros.setAttribute('role','group');
    const todas=btn('notification-filter','',()=>{filtro='todas';render();});
    const nuevas=btn('notification-filter','',()=>{filtro='nuevas';render();});
    filtros.append(todas,nuevas);
    const marcar=btn('notification-mark-all','',()=>{
        const bien=N.marcar(N.avisos().map(n=>n.id));render();status.textContent=t(bien?'todasListas':'fallo');
        nuevas.focus({preventScroll:true});
    });
    herramientas.append(filtros,marcar);
    const lista=crear('div','notification-list');
    const status=crear('p','notification-status');status.setAttribute('role','status');
    const nota=crear('p','notification-note');
    panel.append(cab,herramientas,lista,status,nota);
    wrapper.append(abrir,panel);
    const carrito=cuenta.querySelector('.cart-button');
    cuenta.insertBefore(wrapper,carrito||cuenta.querySelector('.account-menu'));
    function fecha(n) {
        const opciones=n.tipo==='reserva'?{dateStyle:'medium',timeStyle:'short'}:{dateStyle:'medium'};
        return new Intl.DateTimeFormat(locales[idioma],opciones).format(n.fecha);
    }
    function render(){
        const avisos=N.avisos(),leidas=N.leer();
        const noLeidas=avisos.filter(n=>!leidas.has(n.id)).length;
        contador.hidden=noLeidas===0;contador.textContent=noLeidas>99?'99+':String(noLeidas);
        abrir.title=t('titulo');
        abrir.setAttribute('aria-label',t('titulo')+(noLeidas?' · '+noLeidas+' '+t('nuevas').toLowerCase():''));
        if(panel.hidden)return;
        titulo.textContent=t('titulo');x.setAttribute('aria-label',t('cerrar'));
        nota.textContent=t('nota');filtros.setAttribute('aria-label',t('titulo'));
        todas.textContent=t('todas');nuevas.textContent=t('nuevas')+(noLeidas?' ('+noLeidas+')':'');
        todas.setAttribute('aria-pressed',String(filtro==='todas'));
        nuevas.setAttribute('aria-pressed',String(filtro==='nuevas'));
        marcar.textContent=t('marcarTodas');marcar.disabled=noLeidas===0;
        const foco=document.activeElement?.dataset?.notificationId;
        lista.replaceChildren();
        const mostrar=filtro==='nuevas'?avisos.filter(n=>!leidas.has(n.id)):avisos;
        if(!mostrar.length)lista.append(crear('p','notification-empty',t(filtro==='nuevas'?'vacioNuevas':'vacio')));
        for(const n of mostrar){
            const leida=leidas.has(n.id);
            const fila=crear('article','notification-row');fila.classList.toggle('is-unread',!leida);
            const icono=crear('span','notification-dot');icono.setAttribute('aria-hidden','true');
            const contenido=crear('div','notification-body');
            const tipo=crear('small','notification-category',t(n.tipo));
            const nombre=crear('h3','',n.tipo==='evento'?n.titulo[idioma]:t(n.estado));
            const f=crear('time','notification-date',fecha(n));f.dateTime=n.fecha.toISOString();
            const acciones=crear('div','notification-actions');
            const link=crear('a','notification-link',t('abrir'));link.href=n.ruta;
            link.addEventListener('click',()=>{N.marcar([n.id]);cerrar(false);render();});
            acciones.append(link);
            if(!leida){
                const b=btn('notification-read',t('marcar'),()=>{
                    const bien=N.marcar([n.id]);render();status.textContent=t(bien?'lista':'fallo');
                    if(!panel.contains(document.activeElement))nuevas.focus();
                });
                b.dataset.notificationId=n.id;acciones.append(b);
            }
            contenido.append(tipo,nombre,f,acciones);fila.append(icono,contenido);lista.append(fila);
        }
        if(foco){
            const boton=[...lista.querySelectorAll('[data-notification-id]')].find(b=>b.dataset.notificationId===foco);
            if(boton)boton.focus({preventScroll:true});
            else nuevas.focus({preventScroll:true});
        }
    }
    function mostrar(){
        panel.hidden=false;abrir.setAttribute('aria-expanded','true');status.textContent='';
        render();x.focus({preventScroll:true});
    }
    function cerrar(foco){
        if(panel.hidden)return;panel.hidden=true;abrir.setAttribute('aria-expanded','false');
        if(foco)abrir.focus({preventScroll:true});
    }
    document.addEventListener('click',e=>{if(!wrapper.contains(e.target))cerrar(false);});
    document.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&!panel.hidden){e.preventDefault();cerrar(true);}
    });
    function cambiarIdioma(){
        const i=['es','fr','en'].indexOf(document.documentElement.lang);
        idioma=i<0?0:i;status.textContent='';render();
    }
    new MutationObserver(cambiarIdioma).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('storage',e=>{
        if(e.key===null||[N.clave,sucreReservas.clave,'sucreDemoPedidos','sucreDemoSesion','sucreDemoPerfil'].includes(e.key))render();
    });
    document.addEventListener('sucre-notificaciones-actualizar',render);
    document.addEventListener('sucre-perfil-actualizado',render);
    window.addEventListener('pageshow',render);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
    cambiarIdioma();
})();

/* ==================================================
   FAVORITOS COMPARTIDOS
   El enlace contiene únicamente identificadores públicos del catálogo.
   ================================================== */
const sucreCompartirFavoritos = (() => {
    const categorias={pasteles:'Pasteles',cupcakes:'Cupcakes',eclairs:'Éclairs',boulangerie:'Boulangerie',sorpresas:'Cajas sorpresa',temporada:'De temporada',ediciones:'Ediciones especiales',complementos:'Complementos'};
    function validar(ids){
        if(!Array.isArray(ids))return [];
        return [...new Set(ids.filter(id=>typeof id==='string'&&Object.hasOwn(products,id)))].slice(0,Object.keys(products).length);
    }
    function leer(hash){
        if(typeof hash!=='string'||hash.length>2000)return [];
        try{
            const params=new URLSearchParams(hash.replace(/^#/,''));
            if([...params.keys()].length!==1||!params.has('lista'))return [];
            return validar(params.get('lista').split(','));
        }catch{return [];}
    }
    function enlace(ids,base=location.href){
        const seleccion=validar(ids);
        if(!seleccion.length)return '';
        try{
            const url=new URL('favoritos.html',base);
            // No compartir rutas del disco local (podrían contener nombres personales).
            if(!['http:','https:'].includes(url.protocol))return '';
            url.username='';url.password='';url.search='';
            url.hash='lista='+seleccion.join(',');
            return url.href;
        }catch{return '';}
    }
    function ruta(id){
        if(!Object.hasOwn(products,id))return '';
        return id.split('-')[0]+'.html?detalle='+encodeURIComponent(id)+'#producto-'+id;
    }
    return {categorias,validar,leer,enlace,ruta};
})();

(() => {
    const S=sucreCompartirFavoritos;
    const crear=(tag,clase,texto)=>{
        const el=document.createElement(tag);
        if(clase)el.className=clase;
        if(texto!==undefined)el.textContent=texto;
        return el;
    };
    const boton=(clase,texto,accion)=>{
        const b=crear('button',clase,texto);b.type='button';b.addEventListener('click',accion);return b;
    };
    async function copiar(url){
        if(!url||!navigator.clipboard?.writeText)return false;
        try{await navigator.clipboard.writeText(url);return true;}catch{return false;}
    }

    // Perfil: elegir una selección y copiar un enlace, sin publicar información privada.
    const perfil=document.querySelector('#profile #favoritos');
    if(perfil){
        const bloque=crear('div','share-favorites-box');
        const disparador=boton('login-button share-trigger','Compartir favoritos ↗',()=>{
            const abrir=panel.hidden;
            panel.hidden=!abrir;disparador.setAttribute('aria-expanded',String(abrir));
            if(abrir){elegidos=new Set(idsActuales());mostrarOpciones();lista.querySelector('input')?.focus();}
        });
        disparador.setAttribute('aria-expanded','false');disparador.setAttribute('aria-controls','share-favorites-panel');
        const panel=crear('section','share-favorites-panel');panel.id='share-favorites-panel';panel.hidden=true;
        const titulo=crear('h3','','Elige los favoritos que quieres compartir');
        const privacidad=crear('p','share-note','El enlace contiene solo la selección de productos; no comparte tu alias, carrito ni historial.');
        const todos=boton('share-select','Seleccionar todos',()=>{elegidos=new Set(idsActuales());mostrarOpciones();todos.focus();});
        const ninguno=boton('share-select','Deseleccionar todos',()=>{elegidos.clear();mostrarOpciones();ninguno.focus();});
        const seleccionar=crear('div','share-selection');seleccionar.append(todos,ninguno);
        const lista=crear('div','share-choices');
        const caja=crear('div','share-url-box');
        const label=crear('label','','Enlace de la selección');label.htmlFor='share-favorites-url';
        const input=crear('input','share-url');input.type='text';input.id='share-favorites-url';input.readOnly=true;input.spellcheck=false;input.autocomplete='off';
        const acciones=crear('div','share-actions');
        const copiarBtn=boton('button','Copiar enlace',async()=>{
            const url=input.value;
            if(!url)return;
            const ok=await copiar(url);
            if(url!==input.value)return;
            estado.textContent=ok?'¡Enlace copiado!':'Selecciona el enlace y cópialo manualmente.';
            if(!ok){input.focus();input.select();}
        });
        const abrirLista=crear('a','login-button','Ver lista compartida ↗');
        acciones.append(copiarBtn,abrirLista);caja.append(label,input,acciones);
        const avisoLocal=crear('p','share-note','En Live Server, el enlace solo funcionará si la otra persona puede acceder a esa dirección. Para compartir fuera de tu equipo, publica el sitio.');
        const estado=crear('p','shared-status');estado.setAttribute('role','status');
        panel.append(titulo,privacidad,seleccionar,lista,caja,avisoLocal,estado);
        bloque.append(disparador,panel);perfil.append(bloque);
        let elegidos=new Set();
        const idsActuales=()=>S.validar(sucrePerfil.favoritos().map(p=>p.id));
        function actualizarEnlace(){
            const ids=idsActuales().filter(id=>elegidos.has(id));
            const url=S.enlace(ids);input.value=url;caja.hidden=!url;
            if(url){abrirLista.href=url;estado.textContent='';}
            else{abrirLista.removeAttribute('href');estado.textContent=ids.length?'Abre la página con Live Server o desde tu sitio publicado.':'Selecciona al menos un producto.';}
        }
        function mostrarOpciones(){
            const ids=idsActuales();lista.replaceChildren();
            todos.disabled=!ids.length;ninguno.disabled=!ids.length;
            for(const id of ids){
                const item=crear('label','share-choice');
                const check=crear('input');check.type='checkbox';check.checked=elegidos.has(id);
                check.addEventListener('change',()=>{if(check.checked)elegidos.add(id);else elegidos.delete(id);actualizarEnlace();});
                item.append(check,crear('span','share-choice-name',products[id]));lista.append(item);
            }
            actualizarEnlace();
        }
        function actualizar(){
            const ids=idsActuales();bloque.hidden=!ids.length;
            if(!ids.length){panel.hidden=true;disparador.setAttribute('aria-expanded','false');}
            if(!panel.hidden){
                elegidos=new Set([...elegidos].filter(id=>ids.includes(id)));
                mostrarOpciones();
            }
        }
        document.addEventListener('sucre-favoritos-actualizados',actualizar);
        window.addEventListener('storage',e=>{if(e.key==='sucreDemoFavoritos'||e.key===null)actualizar();});
        window.addEventListener('pageshow',actualizar);
        actualizar();
    }

    // Receptor: la selección se lee de la URL, no de la cuenta que la compartió.
    const root=document.querySelector('#shared-favorites');
    if(!root)return;
    const $=id=>root.querySelector('#'+id);
    const grid=$('shared-grid'),status=$('shared-status'),loading=$('shared-loading'),controles=$('shared-controls');
    const guardar=$('shared-save'),copiarBtn=$('shared-copy'),fallback=$('shared-copy-fallback'),input=$('shared-url');
    let ids=S.leer(location.hash),revision=0;
    let fichas=new Map();
    function actualizarGuardar(){
        const anteriores=new Set(sucrePerfil.favoritos().map(p=>p.id));
        const todas=ids.length>0&&ids.every(id=>anteriores.has(id));
        guardar.disabled=todas||!ids.length;
        guardar.textContent=todas?'Lista guardada ✓':'Guardar lista en mis favoritos';
    }
    function renderTarjetas(){
        const cambios=sucreAdminCatalogo.leer();
        const foco=grid.contains(document.activeElement)?document.activeElement.dataset.sharedId:null;
        grid.replaceChildren();
        for(const id of ids){
            const p=fichas.get(id);
            const card=crear('article','shared-favorite');
            const visual=crear('div','shared-favorite-visual');
            const marca=crear('span','','✦');marca.setAttribute('aria-hidden','true');visual.append(marca);
            if(p?.imagen){
                const img=crear('img');img.alt='';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.remove(),{once:true});img.src=p.imagen;visual.append(img);
            }
            const cuerpo=crear('div','shared-favorite-info');
            const cat=crear('span','eyebrow',S.categorias[id.split('-')[0]]);
            const nombre=crear('h3','',products[id]);
            const stock=sucreCatalogo.estado(id);
            const disponibilidad=crear('span','stock-label stock-'+stock,sucreCatalogo.etiquetas[stock]);
            const precio=p?(cambios[id]?.precio??p.precioBase):null;
            const valor=crear('strong','shared-favorite-price',precio===null?'Consultar precio':sucreFormatoCLP.format(precio));
            cuerpo.append(cat,nombre,disponibilidad,valor);
            if(p?.unidadesBandeja>1)cuerpo.append(crear('p','shared-favorite-pack',p.unidadesBandeja+' unidades por bandeja'));
            const enlace=crear('a','login-button','Ver producto ↗');enlace.href=S.ruta(id);enlace.dataset.sharedId=id;cuerpo.append(enlace);
            card.append(visual,cuerpo);grid.append(card);
        }
        if(foco)[...grid.querySelectorAll('[data-shared-id]')].find(a=>a.dataset.sharedId===foco)?.focus({preventScroll:true});
    }
    async function cargar(){
        const token=++revision;
        ids=S.leer(location.hash);fichas=new Map();
        controles.hidden=!ids.length;$('shared-empty').hidden=!!ids.length;
        $('shared-count').textContent=ids.length;
        fallback.hidden=true;status.textContent='';loading.textContent=ids.length?'Consultando el catálogo actual…':'';
        sucreCarga.marcar(loading,!!ids.length,grid);
        actualizarGuardar();renderTarjetas();
        if(!ids.length)return;
        // Reutilizar la lectura del catálogo existente; los precios antiguos no se comparten.
        const pedido={productos:ids.map(id=>({claveProducto:id,nombre:products[id],cantidad:1,unidadesBandeja:1}))};
        try{
            const r=await sucreRepetirPedido.cargar(pedido);
            if(token!==revision)return;
            fichas=r.datos;
            // Mantener el foco del enlace si se actualizan sus datos.
            renderTarjetas();
            loading.textContent=ids.some(id=>!fichas.has(id))?'No se pudieron verificar todos los precios. Consulta los productos originales.':'';
        }catch{if(token===revision)loading.textContent='No se pudieron verificar todos los precios. Consulta los productos originales.';}
        finally{if(token===revision)sucreCarga.marcar(loading,false,grid);}
    }
    copiarBtn.addEventListener('click',async()=>{
        const url=S.enlace(ids);
        if(!url){status.textContent='Abre la página con Live Server o desde tu sitio publicado.';return;}
        const ok=await copiar(url);
        if(url!==S.enlace(ids))return;
        fallback.hidden=ok;status.textContent=ok?'¡Enlace copiado!':'Selecciona el enlace y cópialo manualmente.';
        if(!ok){input.value=url;input.focus();input.select();}
    });
    guardar.addEventListener('click',()=>{
        const resultado=sucrePerfil.agregarFavoritos(ids);
        if(resultado===null){status.textContent='No se pudo guardar la selección.';return;}
        actualizarGuardar();
        status.textContent=resultado?'¡Lista guardada! Tus favoritos anteriores se conservaron.':'Estos productos ya estaban en tus favoritos.';
        $('shared-status').tabIndex=-1;$('shared-status').focus({preventScroll:true});
    });
    window.addEventListener('hashchange',cargar);
    window.addEventListener('storage',e=>{
        if(e.key==='sucreDemoFavoritos'||e.key===null)actualizarGuardar();
        if(e.key===sucreAdminCatalogo.clave||e.key===null)renderTarjetas();
    });
    window.addEventListener('pageshow',e=>{if(e.persisted)cargar();});
    cargar();
})();

/* ==================================================
   ESTADÍSTICAS DE ADMINISTRACIÓN
   Solo lectura de pedidos académicos locales (sin datos de ventas reales).
   ================================================== */
const sucreEstadisticas = (() => {
    const estados=['confirmado','preparacion','listo','finalizado'];
    const dias=(d,n)=>{const copia=new Date(d);copia.setDate(copia.getDate()+n);return copia;};
    const inicioDia=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
    const inicioMes=d=>new Date(d.getFullYear(),d.getMonth(),1);
    const claveMes=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
    function calcular(datos,periodo='30',ahora=new Date()){
        if(!['7','30','todo'].includes(periodo))periodo='30';
        const hoy=inicioDia(ahora);
        const desde=periodo==='todo'?null:dias(hoy,-Number(periodo)+1);
        // El historial del proyecto conserva hasta 30 pedidos. Los registros
        // inválidos no deben producir cifras falsas, infinitas o fechas erróneas.
        const ids=new Set();
        const pedidos=(Array.isArray(datos)?datos:[]).filter(p=>{
            if(!p||typeof p.id!=='string'||ids.has(p.id)||!Number.isFinite(p.fecha)||
                !Number.isSafeInteger(p.total)||p.total<0||p.total>19999999980000||
                !Array.isArray(p.productos))return false;
            const d=new Date(p.fecha);
            if(!Number.isFinite(d.getTime())||d>ahora||(desde&&d<desde))return false;
            ids.add(p.id);return true;
        }).slice(0,30);
        const total=pedidos.reduce((s,p)=>s+p.total,0);
        const porEstado=Object.fromEntries(estados.map(e=>[e,0]));
        const popular=new Map();
        let productosSinIdentificar=0;
        for(const p of pedidos){
            porEstado[estados.includes(p.estado)?p.estado:'confirmado']++;
            const agrupados=sucreRepetirPedido.agrupar(p);
            productosSinIdentificar+=agrupados.omitidos.length;
            for(const g of agrupados.grupos)popular.set(g.id,(popular.get(g.id)||0)+1);
        }
        const favoritos=[...popular].map(([id,n])=>({id,nombre:products[id],n}))
            .sort((a,b)=>b.n-a.n||a.nombre.localeCompare(b.nombre,'es',{sensitivity:'base'})).slice(0,5);
        const intervalos=[];
        if(periodo==='todo'){
            const meses=new Map();
            for(const p of pedidos){
                const d=new Date(p.fecha),key=claveMes(d);
                if(!meses.has(key))meses.set(key,{desde:inicioMes(d),hasta:new Date(d.getFullYear(),d.getMonth()+1,0),total:0,n:0,tipo:'mes'});
                const fila=meses.get(key);fila.total+=p.total;fila.n++;
            }
            const orden=[...meses.values()].sort((a,b)=>a.desde-b.desde);
            if(orden.length>12){
                const antiguos=orden.splice(0,orden.length-11);
                intervalos.push({tipo:'anteriores',desde:antiguos[0].desde,hasta:antiguos.at(-1).hasta,
                    total:antiguos.reduce((s,p)=>s+p.total,0),n:antiguos.reduce((s,p)=>s+p.n,0)});
            }
            intervalos.push(...orden);
        }else{
            const paso=periodo==='7'?1:7;
            const manana=dias(hoy,1);
            for(let d=desde;d<manana;d=dias(d,paso)){
                const fin=dias(d,paso);
                const hasta=fin>manana?manana:fin;
                const incluidos=pedidos.filter(p=>p.fecha>=d.getTime()&&p.fecha<hasta.getTime());
                intervalos.push({tipo:paso===1?'dia':'rango',desde:d,hasta:dias(hasta,-1),
                    total:incluidos.reduce((s,p)=>s+p.total,0),n:incluidos.length});
            }
        }
        return {periodo,desde,hoy,cantidad:pedidos.length,total,promedio:pedidos.length?Math.round(total/pedidos.length):0,
            completados:porEstado.finalizado,porEstado,favoritos,intervalos,productosSinIdentificar};
    }
    return {calcular,estados};
})();

(() => {
    const admin=document.querySelector('#admin-demo');
    const intro=admin?.querySelector('.admin-intro');
    if(!intro||admin.querySelector('.admin-analytics'))return;
    const locales=['es-CL','fr-FR','en-GB'];
    let idioma=0,periodo='30';
    const textos={
        titulo:['Estadísticas de la tienda','Statistiques de la boutique','Store analytics'],
        nota:['Solo pedidos simulados conservados en este navegador. El importe usa el total registrado, después de descuentos; no es dinero recibido.','Uniquement les commandes simulées conservées dans ce navigateur. Le montant correspond au total enregistré après réduction ; ce n’est pas de l’argent reçu.','Only simulated orders kept in this browser. Amounts use the recorded total after discounts; no money was received.'],
        siete:['7 días','7 jours','7 days'],
        treinta:['30 días','30 jours','30 days'],
        todo:['Todo el historial','Tout l’historique','All history'],
        periodo:['Período de estadísticas','Période des statistiques','Analytics period'],
        pedidos:['Pedidos registrados','Commandes enregistrées','Recorded orders'],
        importe:['Importe simulado','Montant simulé','Simulated amount'],
        promedio:['Promedio por pedido','Moyenne par commande','Average per order'],
        finalizados:['Pedidos finalizados','Commandes terminées','Completed orders'],
        tiempo:['Importe por período','Montant par période','Amount by period'],
        masPedidos:['Productos más presentes','Produits les plus commandés','Most ordered products'],
        porProducto:['Número de pedidos que contienen cada producto, una vez por pedido.','Nombre de commandes contenant chaque produit, une fois par commande.','Number of orders containing each product, once per order.'],
        estado:['Estado de los pedidos','État des commandes','Order status'],
        confirmado:['Confirmado','Confirmée','Confirmed'],
        preparacion:['En preparación','En préparation','In preparation'],
        listo:['Listo para recoger','Prête à retirer','Ready for pickup'],
        finalizado:['Finalizado','Terminée','Completed'],
        vacio:['Todavía no hay pedidos de prueba en este período.','Aucune commande de démonstration sur cette période.','No demo orders in this period yet.'],
        vacioProductos:['No hay productos identificados en los pedidos de este período.','Aucun produit identifié dans les commandes de cette période.','No products identified in orders for this period.'],
        antiguos:['Meses anteriores','Mois précédents','Earlier months'],
        omitidos:['Los artículos que no se pudieron identificar o validar no aparecen en la clasificación.','Les articles non identifiés ou non validés ne figurent pas dans le classement.','Items that could not be identified or validated are excluded from the ranking.'],
        limite:['El historial local conserva hasta 30 pedidos.','L’historique local conserve jusqu’à 30 commandes.','Local history keeps up to 30 orders.']
    };
    const t=k=>textos[k][idioma];
    const crear=(tag,clase,texto)=>{
        const el=document.createElement(tag);
        if(clase)el.className=clase;
        if(texto!==undefined)el.textContent=texto;
        return el;
    };
    const root=crear('section','admin-section admin-analytics');
    root.setAttribute('aria-labelledby','analytics-title');
    const encabezado=crear('div','analytics-heading');
    const grupo=crear('div','');
    const titulo=crear('h2','');titulo.id='analytics-title';
    const nota=crear('p','analytics-note');grupo.append(titulo,nota);
    const filtros=crear('div','analytics-filters');filtros.setAttribute('role','group');
    const botones=new Map();
    for(const [id,k] of [['7','siete'],['30','treinta'],['todo','todo']]){
        const b=crear('button','analytics-filter');b.type='button';
        b.addEventListener('click',()=>{periodo=id;render();});
        filtros.append(b);botones.set(id,{b,k});
    }
    encabezado.append(grupo,filtros);
    const metricas=crear('div','analytics-metrics');
    const metricasDef=['pedidos','importe','promedio','finalizados'];
    const valores=new Map();
    for(const key of metricasDef){
        const tarjeta=crear('article','analytics-metric'),label=crear('span',''),valor=crear('strong','');
        tarjeta.append(label,valor);metricas.append(tarjeta);valores.set(key,{label,valor});
    }
    const graficos=crear('div','analytics-grid');
    function panel(){
        const card=crear('section','analytics-chart');
        const h=crear('h3',''),sub=crear('p','analytics-chart-note'),lista=crear('div','analytics-bars');
        card.append(h,sub,lista);return {card,h,sub,lista};
    }
    const ventas=panel(),ranking=panel(),estados=panel();
    ventas.card.classList.add('analytics-sales');
    graficos.append(ventas.card,ranking.card,estados.card);
    const limite=crear('p','analytics-note analytics-limit');
    const anuncio=crear('p','analytics-sr');anuncio.setAttribute('role','status');anuncio.setAttribute('aria-live','polite');
    root.append(encabezado,metricas,graficos,limite,anuncio);intro.after(root);
    function fecha(d,op){return new Intl.DateTimeFormat(locales[idioma],op).format(d);}
    const numero=n=>new Intl.NumberFormat(locales[idioma]).format(n);
    const dinero=n=>sucreFormatoCLP.format(n); // El catálogo usa siempre CLP.
    function fila(nombre,valor,n,max,detalle=''){
        const item=crear('div','analytics-bar-row');
        const cab=crear('div','analytics-bar-heading');
        const label=crear('span','analytics-bar-name',nombre);
        const cantidad=crear('strong','analytics-bar-value',valor);cab.append(label,cantidad);
        const pista=crear('div','analytics-bar-track');pista.setAttribute('aria-hidden','true');
        const barra=crear('div','analytics-bar-fill');
        barra.style.width=(max>0?Math.max(0,Math.min(100,n/max*100)):0)+'%';
        pista.append(barra);item.append(cab,pista);
        if(detalle)item.append(crear('small','analytics-bar-detail',detalle));
        return item;
    }
    function nombreIntervalo(p){
        if(p.tipo==='anteriores')return t('antiguos');
        if(p.tipo==='mes')return fecha(p.desde,{month:'short',year:'numeric'});
        const inicio=fecha(p.desde,{day:'numeric',month:'short'});
        return p.tipo==='dia'||p.desde.getTime()===p.hasta.getTime()?inicio:inicio+' – '+fecha(p.hasta,{day:'numeric',month:'short'});
    }
    function textoPeriodo(){
        if(periodo==='todo')return t('todo');
        return t(periodo==='7'?'siete':'treinta');
    }
    function render(){
        const datos=sucreEstadisticas.calcular(sucrePerfil.pedidos(),periodo);
        titulo.textContent=t('titulo');nota.textContent=t('nota');
        filtros.setAttribute('aria-label',t('periodo'));
        for(const [id,{b,k}] of botones){b.textContent=t(k);b.setAttribute('aria-pressed',String(id===periodo));}
        const m={pedidos:numero(datos.cantidad),importe:dinero(datos.total),promedio:dinero(datos.promedio),finalizados:numero(datos.completados)};
        for(const [key,{label,valor}] of valores){label.textContent=t(key);valor.textContent=m[key];}
        ventas.h.textContent=t('tiempo');ventas.sub.textContent=textoPeriodo();
        ranking.h.textContent=t('masPedidos');ranking.sub.textContent=t('porProducto');
        estados.h.textContent=t('estado');estados.sub.textContent=textoPeriodo();
        for(const g of [ventas,ranking,estados])g.lista.replaceChildren();
        if(!datos.cantidad){
            for(const g of [ventas,ranking,estados])g.lista.append(crear('p','analytics-empty',t('vacio')));
        }else{
            const max=Math.max(0,...datos.intervalos.map(i=>i.total));
            for(const p of datos.intervalos)ventas.lista.append(fila(nombreIntervalo(p),dinero(p.total),p.total,max));
            if(datos.favoritos.length){
                const maxPedidos=Math.max(...datos.favoritos.map(p=>p.n));
                for(const p of datos.favoritos){
                    // Nombre original del catálogo: el traductor general trata esta lista por separado.
                    const f=fila(p.nombre,numero(p.n),p.n,maxPedidos);
                    f.querySelector('.analytics-bar-name').dataset.analyticsProduct=p.id;ranking.lista.append(f);
                }
            }else ranking.lista.append(crear('p','analytics-empty',t('vacioProductos')));
            if(datos.productosSinIdentificar)ranking.lista.append(crear('p','analytics-chart-note',t('omitidos')));
            for(const estado of sucreEstadisticas.estados){
                const n=datos.porEstado[estado];
                const f=fila(t(estado),numero(n),n,datos.cantidad);
                f.dataset.analyticsState=estado;estados.lista.append(f);
            }
        }
        limite.textContent=t('limite');
        document.dispatchEvent(new Event('sucre-estadisticas-nombres'));
        anuncio.textContent=t('periodo')+': '+textoPeriodo()+'. '+t('pedidos')+': '+m.pedidos+'. '+t('importe')+': '+m.importe+'.';
    }
    function idiomaActual(){
        const i=['es','fr','en'].indexOf(document.documentElement.lang);idioma=i<0?0:i;
        render();
    }
    document.addEventListener('sucre-notificaciones-actualizar',render);
    window.addEventListener('storage',e=>{if(e.key==='sucreDemoPedidos'||e.key===null)render();});
    window.addEventListener('pageshow',e=>{if(e.persisted)render();});
    new MutationObserver(idiomaActual).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    idiomaActual();
})();

/* ==================================================
   IDIOMAS — español, francés e inglés
   Traduce la interfaz, no los identificadores ni los datos guardados.
   ================================================== */
(() => {
    const clave = 'sucreIdioma';
    const idiomas = ['es', 'fr', 'en'];
    let idioma = 'es';
    try {
        const guardado = localStorage.getItem(clave);
        if (idiomas.includes(guardado)) idioma = guardado;
    } catch {}

    // Diccionario: español | francés | inglés.
    // Las frases que no figuren aquí se conservan en su idioma original.
    const diccionario = new Map(`
Resumen|Vue d’ensemble|Overview
Catálogo|Catalogue|Catalog
Movimientos|Mouvements|Movements
Pedidos|Commandes|Orders
Anuncios|Annonces|Announcements
Configuración|Configuration|Settings
Otros ajustes|Autres réglages|Other settings
Programar temporada|Programmer la saison|Schedule season
Disponible desde|Disponible à partir du|Available from
Disponible hasta (inclusive)|Disponible jusqu’au (inclus)|Available through (inclusive)
Deja ambas fechas vacías para mostrar el producto todo el año.|Laissez les deux dates vides pour afficher le produit toute l’année.|Leave both dates empty to show the product all year.
Sin fechas|Sans dates|No dates
Próximamente|Prochainement|Coming soon
Temporada activa|Saison en cours|Active season
Temporada finalizada|Saison terminée|Season ended
La fecha final debe ser igual o posterior a la inicial.|La date de fin doit être égale ou postérieure à la date de début.|The end date must be on or after the start date.
No hay creaciones disponibles en estas fechas.|Aucune création disponible à ces dates.|No creations are available on these dates.
Vuelve a consultar la colección más adelante.|Consultez à nouveau la collection plus tard.|Check this collection again later.
Exportar inventario CSV|Exporter le stock CSV|Export inventory CSV
Exportar movimientos CSV|Exporter les mouvements CSV|Export movements CSV
Solo resultados filtrados|Uniquement les résultats filtrés|Filtered results only
Archivo CSV en español, separado por punto y coma. Solo incluye datos guardados o de referencia.|Fichier CSV en espagnol, séparé par des points-virgules. Inclut uniquement les données enregistrées ou de référence.|Spanish CSV file, separated by semicolons. Includes only saved or reference data.
Informe preparado para descargar.|Rapport prêt à télécharger.|Report ready to download.
No hay registros para exportar.|Aucun enregistrement à exporter.|No records to export.
No se pudo preparar el informe CSV.|Impossible de préparer le rapport CSV.|Could not prepare the CSV report.
Navegación de administración|Navigation d’administration|Administration navigation
Gestionar existencias|Gérer le stock|Manage stock
Experiencias|Expériences|Experiences
Universo Sucré|Univers Sucré|Sucré universe
Mapa del sitio|Plan du site|Site map
Mis favoritos|Mes favoris|My favourites
Ayuda|Aide|Help
Explora todas las secciones de Sucré Cherry desde un solo lugar.|Explorez toutes les sections de Sucré Cherry au même endroit.|Explore all Sucré Cherry sections in one place.
Copias de seguridad|Copies de sauvegarde|Backups
Guarda y recupera la configuración de la tienda en un archivo JSON local.|Enregistrez et restaurez la configuration de la boutique dans un fichier JSON local.|Save and restore shop settings in a local JSON file.
Exportar configuración|Exporter la configuration|Export settings
Incluye preferencias, idioma, vista del catálogo, precios, existencias, movimientos, vitrina y anuncios.|Comprend les préférences, la langue, la vue du catalogue, les prix, les stocks, les mouvements et les annonces.|Includes preferences, language, catalog view, prices, stock, movements and announcements.
Descargar copia JSON|Télécharger la copie JSON|Download JSON backup
Importar configuración|Importer la configuration|Import settings
Selecciona un archivo generado por Sucré Cherry. Puedes elegir qué apartados recuperar.|Sélectionnez un fichier généré par Sucré Cherry. Vous pouvez choisir les sections à restaurer.|Select a file generated by Sucré Cherry. You can choose which sections to restore.
Archivo de copia de seguridad|Fichier de sauvegarde|Backup file
No incluye cuentas, sesiones, pedidos, reservas, carritos, tarjetas de regalo ni saldos. El archivo no se envía a ningún servidor.|N’inclut ni comptes, sessions, commandes, réservations, paniers, cartes cadeaux, ni soldes. Le fichier n’est envoyé à aucun serveur.|Does not include accounts, sessions, orders, reservations, carts, gift cards or balances. The file is not sent to any server.
Vista previa de la copia|Aperçu de la sauvegarde|Backup preview
Fecha de la copia|Date de la sauvegarde|Backup date
Selecciona qué recuperar|Choisissez les éléments à restaurer|Choose what to restore
Preferencias y navegación|Préférences et navigation|Preferences and navigation
Catálogo e inventario|Catalogue et stock|Catalog and inventory
La restauración reemplaza los apartados seleccionados, incluido su historial de inventario. Si un apartado está vacío, volverá a sus valores predeterminados. Descarga primero una copia de tu configuración actual.|La restauration remplace les sections sélectionnées, y compris leur historique de stock. Une section vide retrouve ses valeurs par défaut. Téléchargez d’abord une copie de votre configuration actuelle.|Restoring replaces selected sections, including inventory history. Empty sections return to default settings. Download a backup of your current settings first.
Restaurar selección|Restaurer la sélection|Restore selection
Cancelar importación|Annuler l’importation|Cancel import
Importación cancelada.|Importation annulée.|Import cancelled.
Copia preparada para descargar.|Sauvegarde prête à télécharger.|Backup ready to download.
No se pudo exportar la configuración. Revisa el almacenamiento del navegador.|Impossible d’exporter la configuration. Vérifiez le stockage du navigateur.|Could not export settings. Check browser storage.
Apartados guardados|Sections enregistrées|Saved sections
Productos configurados|Produits configurés|Configured products
Movimientos de inventario|Mouvements de stock|Inventory movements
Anuncios guardados|Annonces enregistrées|Saved announcements
La copia supera el tamaño máximo de 512 KB.|La sauvegarde dépasse la taille maximale de 512 Ko.|The backup exceeds the 512 KB size limit.
Comprobando archivo…|Vérification du fichier…|Checking file…
Archivo válido. Revisa la selección antes de restaurar.|Fichier valide. Vérifiez votre sélection avant de restaurer.|Valid file. Review the selection before restoring.
Archivo no válido o incompatible. No se modificó ningún dato.|Fichier non valide ou incompatible. Aucune donnée n’a été modifiée.|Invalid or incompatible file. No data was changed.
Configuración restaurada. Recargando la página…|Configuration restaurée. Rechargement de la page…|Settings restored. Reloading the page…
La configuración cambió desde la vista previa. Selecciona el archivo otra vez.|La configuration a changé depuis l’aperçu. Sélectionnez à nouveau le fichier.|Settings changed since the preview. Select the file again.
No se pudo revertir toda la importación. Recarga y revisa la configuración.|Impossible d’annuler toute l’importation. Rechargez et vérifiez la configuration.|Could not fully undo the import. Reload and check the settings.
No se pudo importar. Se conservaron los valores anteriores.|Impossible d’importer. Les valeurs précédentes ont été conservées.|Could not import. Previous values were kept.
Historial de inventario|Historique du stock|Inventory history
Últimos 200 cambios de existencias de este navegador. No incluye cambios anteriores a esta actualización.|Les 200 dernières variations du stock dans ce navigateur. Les changements antérieurs à cette mise à jour ne sont pas inclus.|Last 200 stock changes in this browser. Changes before this update are not included.
Tipo de movimiento|Type de mouvement|Movement type
Todos los movimientos|Tous les mouvements|All movements
Inventario inicial|Stock initial|Initial stock
Reposición|Réapprovisionnement|Restock
Ajuste de existencias|Ajustement du stock|Stock adjustment
Límite retirado|Limite supprimée|Limit removed
Catálogo restaurado|Catalogue restauré|Catalog reset
Pedido simulado|Commande simulée|Simulated order
Buscar movimientos|Rechercher des mouvements|Search movements
Buscar por producto…|Rechercher par produit…|Search by product…
No hay movimientos de inventario.|Aucun mouvement de stock.|No inventory movements.
No hay movimientos con estos filtros.|Aucun mouvement pour ces filtres.|No movements match these filters.
Ver más movimientos|Voir plus de mouvements|Show more movements
Movimientos mostrados|Mouvements affichés|Movements shown
Antes|Avant|Before
Después|Après|After
Variación|Variation|Change
Referencia del pedido|Référence de commande|Order reference
¿Restaurar precios, disponibilidad e inventario sin límites? Los pedidos y movimientos registrados se conservan.|Restaurer les prix, la disponibilité et le stock illimité ? Les commandes et les mouvements enregistrés sont conservés.|Restore prices, availability and unlimited stock? Recorded orders and movements are kept.
Existencias|Stock|Stock
Todas las existencias|Tous les stocks|All stock
Existencias bajas|Stock faible|Low stock
Sin existencias|Rupture de stock|Out of stock
Inventario controlado|Stock suivi|Tracked stock
Bandejas disponibles|Plateaux disponibles|Trays available
Cajas disponibles|Coffrets disponibles|Boxes available
Unidades disponibles|Unités disponibles|Units available
Sin límite|Sans limite|Unlimited
Existencias bajas:|Stock faible :|Low stock:
Sin existencias:|Rupture de stock :|Out of stock:
Deja el campo vacío para no limitar existencias. Las cantidades se cuentan por presentación de venta y se descuentan al confirmar un pedido simulado.|Laissez le champ vide pour ne pas limiter le stock. Les quantités correspondent au format de vente et sont déduites lors de la confirmation d’une commande simulée.|Leave blank for unlimited stock. Quantities are counted per sales unit and deducted when a simulated order is confirmed.
¿Restaurar precios, disponibilidad e inventario sin límites? Los pedidos registrados no cambiarán.|Restaurer les prix, la disponibilité et le stock illimité ? Les commandes enregistrées ne changeront pas.|Restore prices, availability and unlimited stock? Recorded orders will not change.
Introduce una cantidad entera válida.|Saisissez une quantité entière valide.|Enter a valid whole number.
Existencias insuficientes.|Stock insuffisant.|Insufficient stock.
Se ajustaron las cantidades del carrito a las existencias disponibles.|Les quantités du panier ont été ajustées au stock disponible.|Cart quantities were adjusted to available stock.
Las existencias cambiaron. Revisa tu carrito antes de confirmar.|Le stock a changé. Vérifiez votre panier avant de confirmer.|Stock has changed. Review your cart before confirming.
No se pudo actualizar el inventario. Revisa las existencias.|Impossible de mettre à jour le stock. Vérifiez les quantités.|Could not update inventory. Check stock levels.
Revisa el inventario en administración.|Vérifiez le stock dans l’administration.|Check inventory in administration.
Anuncios temporales|Annonces temporaires|Temporary announcements
Publica un aviso en la tienda de demostración. Solo se guarda en este navegador.|Publiez une annonce dans la boutique de démonstration. Elle est enregistrée uniquement dans ce navigateur.|Publish a notice in the demo shop. It is saved only in this browser.
Sin publicar|Non publié|Unpublished
Programado|Programmé|Scheduled
Finalizado|Terminé|Ended
Publicado|Publié|Published
Título del anuncio|Titre de l’annonce|Announcement title
Mensaje del anuncio|Message de l’annonce|Announcement message
Novedad de temporada|Nouveauté de saison|Seasonal news
Escribe un mensaje breve…|Écrivez un court message…|Write a short message…
Inicio (opcional)|Début (facultatif)|Start (optional)
Fin (opcional)|Fin (facultative)|End (optional)
Destino del anuncio|Destination de l’annonce|Announcement destination
Sin enlace|Sans lien|No link
Las fechas usan la hora de este dispositivo. Sin inicio, se publica inmediatamente; sin fin, permanece activo.|Les dates utilisent l’heure de cet appareil. Sans début, publication immédiate ; sans fin, l’annonce reste active.|Dates use this device’s time. Without a start, it publishes immediately; without an end, it stays active.
Publicar anuncio|Publier l’annonce|Publish announcement
Vista previa del anuncio|Aperçu de l’annonce|Announcement preview
Guardar anuncio|Enregistrer l’annonce|Save announcement
Retirar anuncio|Retirer l’annonce|Unpublish announcement
Revisa el título, el mensaje y las fechas. El fin debe ser posterior al inicio.|Vérifiez le titre, le message et les dates. La fin doit suivre le début.|Check the title, message and dates. The end must be after the start.
No se pudo guardar el anuncio en este navegador.|Impossible d’enregistrer l’annonce dans ce navigateur.|Could not save the announcement in this browser.
Anuncio guardado.|Annonce enregistrée.|Announcement saved.
Anuncio retirado de la tienda.|Annonce retirée de la boutique.|Announcement removed from the shop.
Aviso de la tienda|Annonce de la boutique|Shop notice
Cerrar anuncio|Fermer l’annonce|Close announcement
Nuestra carta ↗|Notre carte ↗|Our menu ↗
Pasteles ↗|Gâteaux ↗|Cakes ↗
Cupcakes ↗|Cupcakes ↗|Cupcakes ↗
Éclairs ↗|Éclairs ↗|Éclairs ↗
Boulangerie ↗|Boulangerie ↗|Bakery ↗
Cajas sorpresa ↗|Boîtes surprise ↗|Surprise boxes ↗
De temporada ↗|De saison ↗|Seasonal ↗
Ediciones especiales ↗|Éditions spéciales ↗|Special editions ↗
Contacto ↗|Contact ↗|Contact ↗
Estilo del cursor|Style du curseur|Cursor style
Elige el puntero. Se usa el del sistema en contraste alto.|Choisissez le pointeur. Le curseur système est utilisé en contraste élevé.|Choose the pointer. The system cursor is used in high contrast.
Del sistema|Système|System
Elegante|Élégant|Elegant
Pusheen|Pusheen|Pusheen
Vista del catálogo|Affichage du catalogue|Catalog view
Vista|Affichage|View
Cuadrícula|Grille|Grid
Lista|Liste|List
Progreso de lectura|Progression de lecture|Reading progress
Accesos rápidos|Accès rapides|Quick actions
Buscar una página o acción|Rechercher une page ou une action|Find a page or action
Ej. carta, carrito, preferencias…|Ex. carte, panier, préférences…|E.g. menu, cart, preferences…
No hay coincidencias.|Aucun résultat.|No matches.
↑ ↓ Navegar|↑ ↓ Naviguer|↑ ↓ Navigate
Enter Abrir|Entrée Ouvrir|Enter Open
Esc Cerrar|Échap Fermer|Esc Close
Decoración de temporada|Décoration saisonnière|Seasonal decoration
Personaliza los detalles festivos sin cambiar el tema claro u oscuro.|Personnalisez les détails festifs sans modifier le thème clair ou sombre.|Customize festive details without changing the light or dark theme.
Automática (diciembre)|Automatique (décembre)|Automatic (December)
Clásica|Classique|Classic
Navideña|Noël|Christmas
Volver a la tienda|Retour à la boutique|Back to the shop
Mantenimiento|Maintenance|Maintenance
Mantenimiento temporal|Maintenance temporaire|Temporary maintenance
Una pequeña pausa.|Une petite pause.|A little pause.
Volveremos con más momentos dulces.|Nous reviendrons avec de nouveaux moments sucrés.|We will be back with more sweet moments.
Estamos preparando mejoras en nuestra tienda. Hasta en medio del Atlántico necesitamos una pausa de vez en cuando.|Nous préparons des améliorations pour notre boutique. Même au milieu de l’Atlantique, une pause est parfois nécessaire.|We are making improvements to our shop. Even in the middle of the Atlantic, we need a break now and then.
Comprobar disponibilidad|Vérifier la disponibilité|Check availability
El modo de demostración necesita JavaScript.|Le mode de démonstration nécessite JavaScript.|Demo mode requires JavaScript.
Modo mantenimiento|Mode maintenance|Maintenance mode
Simula el cierre temporal de la tienda en este navegador. No modifica el carrito ni el historial.|Simule la fermeture temporaire de la boutique dans ce navigateur. Ne modifie ni le panier ni l’historique.|Simulates a temporary shop closure in this browser. Does not change the cart or history.
Tienda en mantenimiento|Boutique en maintenance|Shop under maintenance
Tienda abierta|Boutique ouverte|Shop open
Activar mantenimiento|Activer la maintenance|Enable maintenance
Desactivar mantenimiento|Désactiver la maintenance|Disable maintenance
Vista previa ↗|Aperçu ↗|Preview ↗
Vista previa de mantenimiento|Aperçu de la maintenance|Maintenance preview
No se pudo guardar el cambio en este navegador.|Impossible d’enregistrer le changement dans ce navigateur.|The change could not be saved in this browser.
Mantenimiento activado. Las páginas de la tienda mostrarán el aviso al abrirse o recargarse.|Maintenance activée. Les pages de la boutique afficheront l’avis à l’ouverture ou au rechargement.|Maintenance enabled. Shop pages will display the notice when opened or reloaded.
Mantenimiento desactivado. La tienda está abierta de nuevo.|Maintenance désactivée. La boutique est de nouveau ouverte.|Maintenance disabled. The shop is open again.
La tienda está abierta de nuevo.|La boutique est de nouveau ouverte.|The shop is open again.
La tienda sigue en mantenimiento. Inténtalo más tarde.|La boutique est toujours en maintenance. Réessayez plus tard.|The shop is still under maintenance. Try again later.
Inicio|Accueil|Home
Reiniciar|Réinitialiser|Reset
Club reiniciado.|Club réinitialisé.|Club reset.
No se pudo reiniciar el club.|Impossible de réinitialiser le club.|Could not reset the club.
GUÍA DE CONSERVACIÓN|GUIDE DE CONSERVATION|STORAGE GUIDE
Disfruta cada bocado.|Savourez chaque bouchée.|Enjoy every bite.
Selecciona una categoría|Choisissez une catégorie|Choose a category
Todas las categorías|Toutes les catégories|All categories
Sigue siempre las indicaciones del envase. Consulta la duración específica de cada producto.|Suivez toujours les instructions de l’emballage. Vérifiez la durée de conservation de chaque produit.|Always follow package instructions. Check the specific shelf life of each product.
Cómo conservar|Comment conserver|How to store
Mantén refrigerados los pasteles con crema o fruta.|Conservez au réfrigérateur les gâteaux à la crème ou aux fruits.|Refrigerate cakes with cream or fruit.
Refrigera los que tengan cobertura perecedera.|Réfrigérez ceux qui ont un glaçage périssable.|Refrigerate cupcakes with perishable frosting.
Conserva refrigerados los éclairs rellenos de crema.|Conservez les éclairs à la crème au réfrigérateur.|Keep cream-filled éclairs refrigerated.
Guarda el pan sin relleno perecedero en un lugar seco.|Gardez le pain sans garniture périssable dans un endroit sec.|Keep bread without perishable fillings in a dry place.
Inicio /|Accueil /|Home /
Inicio / Temporada|Accueil / Saison|Home / Seasonal
Pasteles|Gâteaux|Cakes
Cupcakes|Cupcakes|Cupcakes
Éclairs|Éclairs|Éclairs
Boulangerie|Boulangerie|Bakery
Cajas sorpresa|Coffrets surprises|Surprise boxes
cajas sorpresa|coffrets surprises|surprise boxes
Contacto|Contact|Contact
Menú ☰|Menu ☰|Menu ☰
Menú principal|Menu principal|Main menu
Menú|Menu|Menu
Colecciones|Collections|Collections
Colección|Collection|Collection
De temporada|De saison|Seasonal
Nuestra carta|Notre carte|Our menu
Ver carta|Voir la carte|View menu
La carta|La carte|Menu
Tu cuenta|Votre compte|Your account
Mi cuenta|Mon compte|My account
Mi cuenta (demo)|Mon compte (démo)|My account (demo)
Iniciar sesión|Se connecter|Sign in
Registrarse|S'inscrire|Register
Recuperar contraseña|Réinitialiser le mot de passe|Reset password
Mi perfil|Mon profil|My profile
Ver mi perfil|Voir mon profil|View my profile
Cerrar sesión|Se déconnecter|Sign out
Fundadores|Fondateurs|Founders
Reseñas|Avis|Reviews
Contacto y pedidos|Contact et commandes|Contact and orders
Preguntas frecuentes|Questions fréquentes|Frequently asked questions
Volver arriba ↑|Retour en haut ↑|Back to top ↑
Volver al inicio|Retour à l'accueil|Back to home
Pequeños placeres, grandes recuerdos. Repostería de inspiración francesa.|Petits plaisirs, grands souvenirs. Pâtisserie d'inspiration française.|Little pleasures, lasting memories. French-inspired pastry.
© 2023 Sucré Cherry. Todos los derechos reservados.|© 2023 Sucré Cherry. Tous droits réservés.|© 2023 Sucré Cherry. All rights reserved.
Explorar colección|Découvrir la collection|Explore collection
Explorar colección ↗|Découvrir la collection ↗|Explore collection ↗
Explorar colecciones ↗|Découvrir les collections ↗|Explore collections ↗
Explorar otras colecciones ↗|Découvrir d'autres collections ↗|Explore other collections ↗
Descubrir colección ↗|Découvrir la collection ↗|Discover collection ↗
Haz tu pedido|Passer commande|Place your order
Conversemos|Échangeons|Let's talk
Contactar|Nous contacter|Contact us
Consultar disponibilidad ↗|Vérifier la disponibilité ↗|Check availability ↗
Consultar disponibilidad|Vérifier la disponibilité|Check availability
Consultar información ↗|Demander des informations ↗|Ask for information ↗
Consultar precio|Demander le prix|Ask for price
Ver detalles ↗|Voir les détails ↗|View details ↗
Ver ↗|Voir ↗|View ↗
Carrito|Panier|Cart
Tu pedido|Votre commande|Your order
Cerrar carrito|Fermer le panier|Close cart
Tu carrito está vacío.|Votre panier est vide.|Your cart is empty.
Siempre hay espacio para algo dulce.|Il y a toujours de la place pour une douceur.|There's always room for something sweet.
Finalizar pedido|Finaliser la commande|Checkout
Volver al resumen|Revenir au récapitulatif|Back to summary
Total|Total|Total
Cantidad|Quantité|Quantity
Unidad|Unité|Item
Unidades|Unités|Items
Bandeja|Plateau|Tray
Bandejas|Plateaux|Trays
Cajas|Coffrets|Boxes
Añadir|Ajouter|Add
+ Añadir|+ Ajouter|+ Add
✓ Añadido|✓ Ajouté|✓ Added
Añadir al carrito|Ajouter au panier|Add to cart
Quitar una unidad|Retirer une unité|Remove one item
Añadir una unidad|Ajouter une unité|Add one item
Disminuir cantidad|Diminuer la quantité|Decrease quantity
Aumentar cantidad|Augmenter la quantité|Increase quantity
Disponible|Disponible|Available
Agotado|Épuisé|Sold out
No disponible|Indisponible|Unavailable
No disponible temporalmente|Temporairement indisponible|Temporarily unavailable
Disponibilidad|Disponibilité|Availability
Todos|Tous|All
Disponibles|Disponibles|Available
Agotados|Épuisés|Sold out
Temporalmente no disponibles|Temporairement indisponibles|Temporarily unavailable
Ordenar por|Trier par|Sort by
Orden original|Ordre initial|Default order
Precio: menor a mayor|Prix : croissant|Price: low to high
Precio: mayor a menor|Prix : décroissant|Price: high to low
Nombre: A–Z|Nom : A–Z|Name: A–Z
Restablecer|Réinitialiser|Reset
Mostrar todos|Tout afficher|Show all
Filtros de la colección|Filtres de la collection|Collection filters
No hay productos con este filtro.|Aucun produit ne correspond à ce filtre.|No products match this filter.
Prueba con otra disponibilidad o vuelve a mostrar toda la colección.|Essayez une autre disponibilité ou affichez toute la collection.|Try another availability filter or show the whole collection.
Buscar|Rechercher|Search
Buscar productos|Rechercher des produits|Search products
Cerrar buscador|Fermer la recherche|Close search
¿Qué te apetece?|De quoi avez-vous envie ?|What are you craving?
Chocolate, vainilla, croissant…|Chocolat, vanille, croissant…|Chocolate, vanilla, croissant…
Resultados de búsqueda|Résultats de recherche|Search results
Busca por nombre, sabor o colección.|Recherchez par nom, saveur ou collection.|Search by name, flavour or collection.
Buscando en las colecciones…|Recherche dans les collections…|Searching collections…
No encontramos productos. Prueba con otro término.|Aucun produit trouvé. Essayez un autre terme.|No products found. Try another term.
Saltar al contenido|Aller au contenu|Skip to content
Cerrar ficha del producto|Fermer la fiche produit|Close product details
← Producto anterior|← Produit précédent|← Previous product
Imagen pendiente|Image à venir|Image pending
Imagen no disponible|Image indisponible|Image unavailable
Cargando imagen…|Chargement de l'image…|Loading image…
♡ Guardar|♡ Enregistrer|♡ Save
♥ Guardado|♥ Enregistré|♥ Saved
Guardar en favoritos|Ajouter aux favoris|Save to favourites
Quitar de favoritos|Retirer des favoris|Remove from favourites
Ingredientes y alérgenos|Ingrédients et allergènes|Ingredients and allergens
Ingredientes: información por confirmar.|Ingrédients : informations à confirmer.|Ingredients: information to be confirmed.
Alérgenos: consulta antes de comprar. La ausencia de información no significa ausencia de alérgenos.|Allergènes : renseignez-vous avant l'achat. L'absence d'information ne signifie pas l'absence d'allergènes.|Allergens: ask before buying. Missing information does not mean allergens are absent.
También te puede interesar|Vous aimerez peut-être aussi|You may also like
← Volver a las colecciones|← Retour aux collections|← Back to collections
Tu selección|Votre sélection|Your selection
Un último vistazo antes de confirmar tu pedido.|Un dernier aperçu avant de confirmer votre commande.|One last look before confirming your order.
Tus creaciones|Vos créations|Your creations
Editar carrito|Modifier le panier|Edit cart
Resumen|Récapitulatif|Summary
Productos|Produits|Products
Pedido de demostración: no se realizará ningún cobro ni envío.|Commande de démonstration : aucun paiement ni envoi ne sera effectué.|Demo order: no payment or delivery will take place.
Confirmar pedido de prueba|Confirmer la commande test|Confirm test order
Seguir explorando ↗|Continuer à découvrir ↗|Continue browsing ↗
Descubre nuestras colecciones y elige algo delicioso.|Découvrez nos collections et choisissez une douceur.|Explore our collections and choose something delicious.
¡Pedido de prueba confirmado!|Commande test confirmée !|Test order confirmed!
No se ha efectuado ningún pago ni se ha enviado un pedido real.|Aucun paiement ni envoi réel n'a été effectué.|No payment or real order has been sent.
Ver seguimiento ↗|Voir le suivi ↗|Track order ↗
Tu espacio personal de demostración.|Votre espace personnel de démonstration.|Your personal demo space.
Bienvenido a la maison|Bienvenue à la maison|Welcome to la maison
Crear perfil|Créer un profil|Create profile
Perfil local de demostración|Profil local de démonstration|Local demo profile
Alias ficticio|Pseudonyme fictif|Fictional username
Elige tu avatar|Choisissez votre avatar|Choose your avatar
Cerezas|Cerises|Cherries
Pastel|Gâteau|Cake
Tulipán|Tulipe|Tulip
Estrella|Étoile|Star
Guardar cambios|Enregistrer les modifications|Save changes
¡Cambios guardados!|Modifications enregistrées !|Changes saved!
Mis favoritos|Mes favoris|My favourites
Todavía no tienes favoritos. Marca un corazón en cualquier producto.|Vous n'avez pas encore de favoris. Cliquez sur le cœur d'un produit.|You have no favourites yet. Select the heart on a product.
Mis pedidos|Mes commandes|My orders
Aún no tienes pedidos de prueba.|Vous n'avez pas encore de commandes test.|You have no test orders yet.
Historial de las simulaciones realizadas con el perfil activo.|Historique des simulations du profil actif.|History of simulations with the active profile.
Vaciar historial|Vider l'historique|Clear history
Eliminar historial|Supprimer l'historique|Delete history
Cancelar|Annuler|Cancel
Historial eliminado.|Historique supprimé.|History cleared.
Pedido de prueba|Commande test|Test order
Seguimiento del pedido|Suivi de commande|Order tracking
Confirmado|Confirmée|Confirmed
En preparación|En préparation|In preparation
Listo para recoger|Prête à retirer|Ready for collection
Finalizado|Terminée|Completed
Fecha no disponible|Date indisponible|Date unavailable
El pedido de prueba se registró.|La commande test a été enregistrée.|The test order was recorded.
Se simula la preparación de tus creaciones.|La préparation de vos créations est simulée.|Preparation of your creations is simulated.
El pedido simulado está listo.|La commande simulée est prête.|The simulated order is ready.
La simulación ha concluido.|La simulation est terminée.|The simulation is complete.
Estados simulados: no hay preparación, recogida ni envío reales.|États simulés : aucune préparation, remise ni livraison réelle.|Simulated statuses: no real preparation, collection or delivery.
Crea tu cuenta|Créez votre compte|Create your account
Bienvenido de nuevo|Bon retour|Welcome back
Accede a tu cuenta.|Accédez à votre compte.|Access your account.
Nombre de usuario|Nom d'utilisateur|Username
Nombre|Nom|Name
Correo electrónico|Adresse e-mail|Email address
Contraseña|Mot de passe|Password
Tu mensaje|Votre message|Your message
Ejemplo|Exemple|Example
Enviar consulta|Envoyer la demande|Send enquiry
Hablemos de dulces|Parlons gourmandises|Let's talk sweets
Cuéntanos qué te gustaría pedir.|Dites-nous ce que vous aimeriez commander.|Tell us what you'd like to order.
¿Ya tienes cuenta? Inicia sesión|Vous avez déjà un compte ? Connectez-vous|Already have an account? Sign in
¿No tienes cuenta? Regístrate|Pas encore de compte ? Inscrivez-vous|Don't have an account? Register
¿Olvidaste tu contraseña?|Mot de passe oublié ?|Forgot your password?
Recupera tu acceso|Récupérez votre accès|Recover your access
Solicitar recuperación|Demander la récupération|Request recovery
Volver a iniciar sesión|Retour à la connexion|Back to sign in
Formulario de demostración, sin conexión a un servidor.|Formulaire de démonstration, sans connexion à un serveur.|Demo form, not connected to a server.
Demostración: no se han enviado ni almacenado datos.|Démonstration : aucune donnée n'a été envoyée ni enregistrée.|Demo: no data has been sent or stored.
Demostración: no se enviarán correos.|Démonstration : aucun courriel ne sera envoyé.|Demo: no emails will be sent.
Pedidos|Commandes|Orders
Nuestros productos|Nos produits|Our products
¿Cómo realizo un pedido?|Comment passer une commande ?|How do I place an order?
¿Puedo cambiar las cantidades?|Puis-je modifier les quantités ?|Can I change the quantities?
¿Cómo consulto el estado de mi pedido?|Comment suivre ma commande ?|How do I check my order status?
¿Se realizará un cobro o un envío?|Un paiement ou une livraison seront-ils effectués ?|Will there be a payment or delivery?
¿Qué incluye una bandeja de Boulangerie?|Que contient un plateau de boulangerie ?|What's included in a bakery tray?
¿Qué contienen las cajas sorpresa?|Que contiennent les coffrets surprises ?|What's in the surprise boxes?
¿Dónde veo los ingredientes y alérgenos?|Où consulter les ingrédients et allergènes ?|Where can I see ingredients and allergens?
¿Cómo sé si un producto está disponible?|Comment savoir si un produit est disponible ?|How do I know if a product is available?
¿Necesito una cuenta para explorar el catálogo?|Faut-il un compte pour explorer le catalogue ?|Do I need an account to browse the catalogue?
¿Cómo guardo mis productos favoritos?|Comment enregistrer mes produits favoris ?|How do I save my favourite products?
¿Dónde se guardan mis datos de prueba?|Où sont stockées mes données test ?|Where is my test data stored?
¿Todavía tienes alguna duda?|Vous avez encore une question ?|Still have a question?
Ir a Contacto ↗|Nous contacter ↗|Go to contact ↗
Consultar preguntas frecuentes ↗|Consulter les questions fréquentes ↗|View FAQs ↗
NUESTRAS ESPECIALIDADES|NOS SPÉCIALITÉS|OUR SPECIALITIES
Una colección para cada antojo.|Une collection pour chaque envie.|A collection for every craving.
El arte de|L'art de|The art of
endulzar|sublimer|sweetening
tus momentos.|vos instants.|your moments.
Hecho con dedicación|Fait avec soin|Made with care
Para compartir|À partager|To share
Recetas exclusivas|Recettes exclusives|Exclusive recipes
Años de trayectoria|Années d'expérience|Years of experience
Elaboración artesanal|Fabrication artisanale|Handcrafted
Capas de encanto|Des couches de délices|Layers of delight
Pequeñas obras de arte|Petites œuvres d'art|Little works of art
Un clásico parisino|Un classique parisien|A Parisian classic
El encanto de lo recién horneado|Le charme du tout juste sorti du four|The charm of freshly baked goods
Una segunda oportunidad para algo delicioso|Une seconde chance pour une douceur|A second chance for something delicious
Un invierno de dulces recuerdos|Un hiver de doux souvenirs|A winter of sweet memories
Una Navidad muy Sucrée.|Un Noël tout en douceur.|A very sweet Christmas.
Descubre nuestras creaciones de edición navideña.|Découvrez nos créations de Noël.|Discover our Christmas creations.
Explorar temporada ↗|Découvrir la saison ↗|Explore seasonal collection ↗
Un momento para compartir.|Un moment à partager.|A moment to share.
¿Algo especial en mente?|Une envie particulière ?|Something special in mind?
Cuéntanos tu idea y consulta las opciones disponibles.|Parlez-nous de votre idée et découvrez les options.|Tell us your idea and explore available options.
Una sorpresa con propósito|Une surprise pleine de sens|A surprise with purpose
Una pasión que se comparte.|Une passion à partager.|A passion to share.
Palabras que endulzan.|Des mots tout doux.|Sweet words.
La dulzura está en los detalles.|La douceur est dans les détails.|Sweetness is in the details.
Un pequeño lujo cotidiano.|Un petit luxe quotidien.|A little everyday luxury.
Comparte tu experiencia ↗|Partagez votre expérience ↗|Share your experience ↗
Diseña tu ocasión ↗|Imaginez votre événement ↗|Design your occasion ↗
Descubre nuestras creaciones de inspiración francesa, elaboradas con cuidado para convertir cada ocasión en un recuerdo delicioso.|Découvrez nos créations d'inspiration française, confectionnées avec soin pour transformer chaque occasion en un souvenir délicieux.|Discover our French-inspired creations, carefully made to turn every occasion into a delicious memory.
Capas de sabor para celebrar momentos especiales.|Des couches de saveurs pour célébrer les moments spéciaux.|Layers of flavour to celebrate special moments.
Pequeñas creaciones para disfrutar y compartir.|De petites créations à savourer et à partager.|Little creations to enjoy and share.
Un clásico francés para una pausa dulce.|Un classique français pour une pause gourmande.|A French classic for a sweet break.
Una colección de sabores pensada para compartir.|Une collection de saveurs pensée pour le partage.|A collection of flavours made for sharing.
Dulces individuales para regalar, celebrar o disfrutar.|Des douceurs individuelles à offrir, fêter ou savourer.|Individual treats to gift, celebrate or enjoy.
Repostería de inspiración francesa, en su expresión más delicada.|La pâtisserie d'inspiration française dans son expression la plus délicate.|French-inspired pastry at its most delicate.
Delicadas capas, aromas de mantequilla y pequeños placeres artesanales. Elige tus bandejas para compartir.|Des couches délicates, des arômes de beurre et de petits plaisirs artisanaux. Choisissez vos plateaux à partager.|Delicate layers, buttery aromas and little handmade pleasures. Choose your trays to share.
Rescatamos los excedentes del día que siguen en buen estado. Cada caja es diferente y su contenido depende de la disponibilidad.|Nous valorisons les invendus du jour encore en bon état. Chaque coffret est différent et son contenu dépend des disponibilités.|We rescue surplus items from the day that are still in good condition. Each box is different and its contents depend on availability.
Una edición de Navidad inspirada en las tradiciones de la repostería francesa.|Une édition de Noël inspirée des traditions de la pâtisserie française.|A Christmas edition inspired by French pastry traditions.
Productos y precios ilustrativos de temporada. El catálogo representa una colección de demostración.|Produits et prix saisonniers indicatifs. Le catalogue présente une collection de démonstration.|Illustrative seasonal products and prices. This catalogue is a demo collection.
Precios y disponibilidad de demostración; no se realizan pedidos reales.|Prix et disponibilités de démonstration ; aucune commande réelle n'est passée.|Demo prices and availability; no real orders are placed.
Las cajas dependen de los excedentes disponibles. No incluyen productos caducados. Consulta los ingredientes, alérgenos y las instrucciones de conservación antes de comprar.|Les coffrets dépendent des invendus disponibles. Ils ne contiennent pas de produits périmés. Renseignez-vous sur les ingrédients, allergènes et consignes de conservation avant l'achat.|Boxes depend on the available surplus. They do not contain expired products. Ask about ingredients, allergens and storage instructions before buying.
Todo lo que necesitas saber para disfrutar de nuestro catálogo de demostración.|Tout ce qu'il faut savoir pour découvrir notre catalogue de démonstration.|Everything you need to know to enjoy our demo catalogue.
Desde tu selección hasta la confirmación.|De votre sélection à la confirmation.|From selection to confirmation.
Colecciones, bandejas y cajas sorpresa.|Collections, plateaux et coffrets surprises.|Collections, trays and surprise boxes.
Favoritos, perfil e historial.|Favoris, profil et historique.|Favourites, profile and history.
Explora las colecciones, añade los productos que prefieras al carrito y selecciona «Finalizar pedido». Revisa el resumen y confirma tu pedido de prueba.|Parcourez les collections, ajoutez les produits souhaités au panier et finalisez la commande. Vérifiez le récapitulatif et confirmez votre commande test.|Browse the collections, add products to your cart and select Checkout. Review the summary and confirm your test order.
Sí. Puedes aumentar o disminuir cantidades en el carrito o editarlo desde el resumen. Los productos de Boulangerie se añaden y retiran por bandejas completas.|Oui. Vous pouvez modifier les quantités dans le panier ou depuis le récapitulatif. Les produits de boulangerie se commandent par plateaux entiers.|Yes. You can increase or decrease quantities in the cart or edit it from the summary. Bakery items are added or removed by whole trays.
No. Sucré Cherry es un proyecto académico. La confirmación, el seguimiento, el retiro y los precios son ilustrativos; no se procesan compras, entregas ni pagos reales.|Non. Sucré Cherry est un projet scolaire. Confirmation, suivi, retrait et prix sont illustratifs ; aucun achat, paiement ni livraison réels ne sont traités.|No. Sucré Cherry is a school project. Confirmation, tracking, collection and prices are illustrative; no real purchases, deliveries or payments are processed.
Abre «Ver detalles» en cada producto. Si los ingredientes o alérgenos están pendientes de confirmar, no interpretes esa ausencia de información como garantía de que el producto es apto para una alergia.|Ouvrez la fiche de chaque produit. Si les ingrédients ou allergènes restent à confirmer, ne considérez pas ce manque d'information comme une garantie d'absence d'allergènes.|Open the details for each product. If ingredients or allergens are unconfirmed, do not treat missing information as a guarantee that the product is safe for an allergy.
Las etiquetas de cada tarjeta indican si está disponible, agotado o temporalmente no disponible. Puedes filtrar el catálogo por estos estados. Son existencias de demostración.|Les étiquettes indiquent si chaque produit est disponible, épuisé ou temporairement indisponible. Vous pouvez filtrer le catalogue par état. Les stocks sont fictifs.|Labels show whether each product is available, sold out or temporarily unavailable. You can filter the catalogue by these statuses. Stock levels are for demonstration.
No. Puedes explorar las creaciones y simular un pedido sin registrarte. Un perfil de demostración activo te permite consultar el historial, personalizar tu alias y avatar.|Non. Vous pouvez parcourir les créations et simuler une commande sans inscription. Un profil de démonstration actif permet de consulter l'historique et de personnaliser votre pseudonyme et avatar.|No. Browse creations and simulate an order without registering. An active demo profile lets you view history and customise your username and avatar.
El alias ficticio, avatar, carrito, favoritos e historial se guardan en este navegador. No existe una cuenta real ni se necesitan contraseñas o datos personales. Si cambias de navegador o limpias sus datos, puedes perder el contenido guardado.|Le pseudonyme fictif, l'avatar, le panier, les favoris et l'historique sont enregistrés dans ce navigateur. Il n'existe aucun compte réel et aucun mot de passe ni donnée personnelle n'est requis. Les données peuvent être perdues si vous changez de navigateur ou effacez ses données.|The fictional username, avatar, cart, favourites and history are stored in this browser. There is no real account and no passwords or personal data are needed. Changing browsers or clearing browser data can erase saved content.
Este perfil vive únicamente en este navegador. No es una cuenta segura ni solicita contraseñas.|Ce profil existe uniquement dans ce navigateur. Ce n'est pas un compte sécurisé et aucun mot de passe n'est demandé.|This profile exists only in this browser. It is not a secure account and does not request passwords.
Accede con tu perfil de demostración para editar tu alias y consultar tus favoritos.|Connectez-vous avec votre profil de démonstration pour modifier votre pseudonyme et consulter vos favoris.|Sign in with your demo profile to edit your username and see your favourites.
¿Eliminar todos los pedidos de prueba guardados en este navegador?|Supprimer toutes les commandes test enregistrées dans ce navigateur ?|Delete all test orders saved in this browser?
Consulta el formulario de demostración y explora cómo funciona la atención al cliente.|Consultez le formulaire de démonstration et découvrez le fonctionnement du service client.|Try the demo form and explore how customer support works.
Cuéntanos qué producto te interesa…|Dites-nous quel produit vous intéresse…|Tell us which product interests you…
¿Tienes alguna duda sobre nuestros productos o pedidos?|Vous avez une question sur nos produits ou commandes ?|Have a question about our products or orders?
No se pudo guardar el carrito. Revisa los permisos del navegador.|Impossible d'enregistrer le panier. Vérifiez les autorisations du navigateur.|Could not save the cart. Check browser permissions.
No se pudo guardar el favorito.|Impossible d'enregistrer le favori.|Could not save the favourite.
No se pudo añadir más. Comprueba el límite de cantidad.|Impossible d'en ajouter davantage. Vérifiez la limite de quantité.|Could not add more. Check the quantity limit.
No se pudo actualizar el favorito.|Impossible de mettre à jour le favori.|Could not update the favourite.
Hablemos de|Parlons de|Let's talk
dulces.|gourmandises.|sweets.
Una celebración, un antojo o una idea especial. Nos encantará conocerla.|Une fête, une envie gourmande ou une idée particulière. Nous serions ravis de la découvrir.|A celebration, a craving or a special idea. We'd love to hear about it.
Información de contacto|Coordonnées|Contact information
Visítanos|Rendez-nous visite|Visit us
Un pequeño rincón de Francia, con una ubicación un tanto inesperada.|Un petit coin de France, dans un lieu quelque peu inattendu.|A little corner of France in a somewhat unexpected location.
Notre maison|Notre maison|Our pâtisserie
Océano Pacífico, frente a Antofagasta, Chile.|Océan Pacifique, au large d'Antofagasta, au Chili.|Pacific Ocean, off Antofagasta, Chile.
Océano Atlántico Norte, entre Estados Unidos y España.|Atlantique Nord, entre les États-Unis et l'Espagne.|North Atlantic Ocean, between the United States and Spain.
Océano Atlántico, entre Estados Unidos y España.|Océan Atlantique, entre les États-Unis et l'Espagne.|Atlantic Ocean, between the United States and Spain.
En el océano Atlántico Norte, entre Estados Unidos y España.|Dans l'Atlantique Nord, entre les États-Unis et l'Espagne.|In the North Atlantic Ocean, between the United States and Spain.
Horarios ilustrativos|Horaires indicatifs|Illustrative opening hours
Lunes a sábado · 09:00 a 20:00|Du lundi au samedi · 09:00–20:00|Monday to Saturday · 09:00–20:00
Domingos · Cerrado por marea alta.|Dimanche · Fermé pour cause de marée haute.|Sunday · Closed due to high tide.
Escríbenos|Écrivez-nous|Write to us
Utiliza el formulario de demostración.|Utilisez le formulaire de démonstration.|Use the demo form.
Pastelería ficticia para un proyecto académico.|Pâtisserie fictive pour un projet scolaire.|Fictional pâtisserie for a school project.
Envíanos un mensaje|Envoyez-nous un message|Send us a message
Nombre *|Nom *|Name *
Correo electrónico *|Adresse e-mail *|Email address *
Tu mensaje *|Votre message *|Your message *
Tu nombre|Votre nom|Your name
nombre@ejemplo.com|nom@exemple.com|name@example.com
Enviar consulta ↗|Envoyer la demande ↗|Send enquiry ↗
* Campos obligatorios. Formulario de demostración, sin conexión a un servidor.|* Champs obligatoires. Formulaire de démonstration, sans connexion à un serveur.|* Required fields. Demo form, not connected to a server.
Un rincón en el Pacífico.|Un petit coin du Pacifique.|A little corner of the Pacific.
Un rincón en el Atlántico.|Un petit coin de l'Atlantique.|A little corner of the Atlantic.
Un rincón en el Atlántico Norte.|Un petit coin de l'Atlantique Nord.|A little corner of the North Atlantic.
Repostería francesa con vistas al mar. Literalmente.|Pâtisserie française avec vue sur la mer. Littéralement.|French pastry with a sea view. Literally.
Ubicación ficticia. No corresponde a un local real ni es un destino para visitar.|Lieu fictif. Il ne correspond pas à un établissement réel ni à une destination à visiter.|Fictional location. It is not a real shop or a destination to visit.
Abrir mapa ↗|Ouvrir la carte ↗|Open map ↗
Mapa de la ubicación ficticia de Sucré Cherry en el océano Pacífico|Carte de l'emplacement fictif de Sucré Cherry dans le Pacifique|Map of Sucré Cherry's fictional location in the Pacific Ocean
Mapa de la ubicación ficticia de Sucré Cherry en el océano Atlántico|Carte de l'emplacement fictif de Sucré Cherry dans l'Atlantique|Map of Sucré Cherry's fictional location in the Atlantic Ocean
Mapa de la ubicación ficticia de Sucré Cherry en el océano Atlántico Norte|Carte de l'emplacement fictif de Sucré Cherry dans l'Atlantique Nord|Map of Sucré Cherry's fictional location in the North Atlantic Ocean
NOTRE MAISON • DEPUIS 2023|NOTRE MAISON • DEPUIS 2023|OUR PÂTISSERIE • SINCE 2023
BIENVENUE|BIENVENUE|WELCOME
UN MESSAGE POUR NOUS|UN MESSAGE POUR NOUS|A MESSAGE FOR US
OÙ NOUS TROUVER|OÙ NOUS TROUVER|WHERE TO FIND US
Noël|Noël|Christmas
COLLECTION DE NOËL|COLLECTION DE NOËL|CHRISTMAS COLLECTION
Colección de Navidad|Collection de Noël|Christmas collection
Bûche de Noël|Bûche de Noël|Christmas yule log
Tartaleta de manzana y canela|Tartelette aux pommes et à la cannelle|Apple and cinnamon tartlet
Sablé de vainilla|Sablé à la vanille|Vanilla shortbread
Bûche de Noël de chocolate|Bûche de Noël au chocolat|Chocolate Christmas yule log
Sablé de vainilla con forma de estrella|Sablé à la vanille en forme d'étoile|Star-shaped vanilla shortbread
Porción de tronco navideño con capas de bizcocho y crema de chocolate.|Part de bûche de Noël composée de couches de génoise et de crème au chocolat.|A slice of Christmas yule log layered with sponge cake and chocolate cream.
Masa dorada y una combinación de manzana y notas especiadas.|Une pâte dorée associée à des pommes et à des notes épicées.|Golden pastry with a combination of apple and warm spices.
Una galleta delicada con forma de estrella y aroma de vainilla.|Un biscuit délicat en forme d'étoile au parfum de vanille.|A delicate star-shaped biscuit with a vanilla aroma.
LA COLLECTION|LA COLLECTION|THE COLLECTION
LA BOULANGERIE|LA BOULANGERIE|THE BAKERY
LA SECONDE CHANCE|LA SECONDE CHANCE|A SECOND CHANCE
La Boîte Surprise|La Boîte Surprise|The Surprise Box
50% aprox. DTO.|ENV. 50 % DE REMISE|APPROX. 50% OFF
Milhojas de frutos rojos|Mille-feuille aux fruits rouges|Red berry mille-feuille
Chocolate intenso|Chocolat intense|Intense chocolate
Vainilla y frutos rojos|Vanille et fruits rouges|Vanilla and red berries
Cheesecake de frambuesa|Cheesecake à la framboise|Raspberry cheesecake
Tarta de limón|Tarte au citron|Lemon tart
Ópera de chocolate y café|Opéra au chocolat et au café|Chocolate and coffee opera cake
Vainilla|Vanille|Vanilla
Chocolate|Chocolat|Chocolate
Frambuesa|Framboise|Raspberry
Limón y merengue|Citron et meringue|Lemon and meringue
Cupcake de vainilla|Cupcake à la vanille|Vanilla cupcake
Cupcake de chocolate|Cupcake au chocolat|Chocolate cupcake
Cupcake de frambuesa|Cupcake à la framboise|Raspberry cupcake
Cupcake de limón y merengue|Cupcake au citron et à la meringue|Lemon and meringue cupcake
Cupcake Cookies & Cream|Cupcake Cookies & Cream|Cookies & Cream cupcake
Cupcake Red Velvet|Cupcake Red Velvet|Red Velvet cupcake
Cookies & Cream|Cookies & Cream|Cookies & Cream
Red Velvet|Red Velvet|Red Velvet
Café|Café|Coffee
Pistacho|Pistache|Pistachio
Caramelo salado|Caramel salé|Salted caramel
Avellanas|Noisettes|Hazelnuts
Éclair de chocolate|Éclair au chocolat|Chocolate éclair
Éclair de vainilla|Éclair à la vanille|Vanilla éclair
Éclair de café|Éclair au café|Coffee éclair
Éclair de pistacho|Éclair à la pistache|Pistachio éclair
Éclair de caramelo salado|Éclair au caramel salé|Salted caramel éclair
Éclair de avellanas|Éclair aux noisettes|Hazelnut éclair
Croissant clásico|Croissant classique|Classic croissant
Croissant de almendras|Croissant aux amandes|Almond croissant
Pain au chocolat|Pain au chocolat|Chocolate pastry
Brioche|Brioche|Brioche
Madeleine|Madeleine|Madeleine
Pan artesanal|Pain artisanal|Artisan bread
Petite Surprise|Petite Surprise|Small Surprise
Grande Surprise|Grande Surprise|Large Surprise
Surprise Familiale|Surprise Familiale|Family Surprise
Capas crujientes, crema y un toque de frutos rojos.|Des couches croustillantes, de la crème et une touche de fruits rouges.|Crisp layers, cream and a touch of red berries.
Una propuesta para quienes disfrutan del cacao.|Une création pour les amateurs de cacao.|A creation for cocoa lovers.
Un clásico delicado para celebraciones.|Un classique délicat pour les grandes occasions.|A delicate classic for celebrations.
Crema de queso sobre una base crujiente con frambuesas.|Une crème au fromage sur une base croustillante, accompagnée de framboises.|Cream cheese on a crisp base with raspberries.
Crema de limón y un delicado acabado de merengue.|Une crème au citron et une délicate finition de meringue.|Lemon cream with a delicate meringue topping.
Finas capas de bizcocho, café y chocolate.|De fines couches de génoise, de café et de chocolat.|Thin layers of sponge cake, coffee and chocolate.
Una base suave con un acabado cremoso.|Une base moelleuse avec une finition crémeuse.|A soft cake base with a creamy topping.
Un pequeño capricho de cacao.|Une petite gourmandise au cacao.|A little cocoa treat.
Una combinación de dulzura y notas frutales.|Une alliance de douceur et de notes fruitées.|A combination of sweetness and fruity notes.
Un toque cítrico con una delicada cobertura.|Une touche d'agrumes sous un délicat glaçage.|A citrus touch with a delicate topping.
Crema suave con trocitos de galleta.|Une crème onctueuse avec des morceaux de biscuit.|Smooth cream with cookie pieces.
Bizcocho de cacao suave con crema de queso.|Un gâteau moelleux au cacao et une crème au fromage.|Soft cocoa sponge with cream cheese frosting.
Masa choux con una propuesta de relleno de chocolate.|Une pâte à choux garnie d'une préparation au chocolat.|Choux pastry with a chocolate filling.
Un clásico de crema suave.|Un classique à la crème onctueuse.|A classic with smooth cream.
Notas aromáticas para acompañar tu pausa.|Des notes aromatiques pour accompagner votre pause.|Aromatic notes for a relaxing break.
Crema de pistacho con un acabado delicado.|Une crème à la pistache et une délicate finition.|Pistachio cream with a delicate finish.
Una combinación equilibrada de caramelo y sal.|Une alliance équilibrée de caramel et de sel.|A balanced combination of caramel and salt.
Relleno cremoso con notas de avellana tostada.|Une garniture crémeuse aux notes de noisette grillée.|A creamy filling with roasted hazelnut notes.
Capas doradas de mantequilla y masa ligera.|Des couches dorées au beurre et une pâte légère.|Golden buttery layers and light pastry.
Relleno suave de almendras y acabado crujiente.|Une garniture onctueuse aux amandes et une finition croustillante.|A smooth almond filling and crisp finish.
Masa laminada con un corazón de chocolate.|Une pâte feuilletée avec un cœur de chocolat.|Flaky laminated pastry with a chocolate centre.
Pan tierno y delicado, ligeramente dulce.|Un pain tendre et délicat, légèrement sucré.|Soft, delicate and lightly sweet bread.
Pequeño bizcocho francés de textura esponjosa.|Un petit gâteau français à la texture moelleuse.|A small French cake with a soft, spongy texture.
Corteza crujiente y miga suave.|Une croûte croustillante et une mie moelleuse.|A crisp crust and soft crumb.
Una pequeña selección de 2 a 3 dulces y piezas de panadería.|Une petite sélection de 2 à 3 douceurs et produits de boulangerie.|A small selection of 2 to 3 sweet treats and bakery items.
Una selección de 4 a 6 piezas variadas para compartir.|Une sélection de 4 à 6 pièces variées à partager.|A selection of 4 to 6 assorted pieces to share.
Una selección de 7 a 10 piezas para disfrutar en compañía.|Une sélection de 7 à 10 pièces à savourer ensemble.|A selection of 7 to 10 pieces to enjoy together.
¿Una mesa para compartir?|Une table à partager ?|A table to share?
Consulta las opciones para tus celebraciones. Precios ilustrativos por bandeja.|Découvrez les options pour vos fêtes. Prix indicatifs par plateau.|Ask about options for your celebrations. Illustrative prices per tray.
Preferencias|Préférences|Preferences
Cerrar preferencias|Fermer les préférences|Close preferences
Personaliza tu experiencia en Sucré Cherry.|Personnalisez votre expérience chez Sucré Cherry.|Personalise your Sucré Cherry experience.
Sonido del carrito|Son du panier|Cart sound
Reproduce una notificación al añadir un producto.|Joue un son lorsqu'un produit est ajouté.|Play a notification when a product is added.
Animaciones|Animations|Animations
Efectos de entrada, desplazamiento y movimiento al interactuar.|Effets d'apparition, de défilement et de mouvement lors des interactions.|Entrance, scrolling and interaction effects.
Tu dispositivo solicita reducir el movimiento. Respetamos esa preferencia.|Votre appareil demande de réduire les animations. Nous respectons cette préférence.|Your device requests reduced motion. We respect that preference.
Las preferencias se guardan en este navegador.|Les préférences sont enregistrées dans ce navigateur.|Preferences are saved in this browser.
Preferencias guardadas.|Préférences enregistrées.|Preferences saved.
Cambios aplicados, pero no se pudieron guardar en el navegador.|Modifications appliquées, mais impossible de les enregistrer dans le navigateur.|Changes applied, but they could not be saved in the browser.
Restablecer preferencias|Réinitialiser les préférences|Reset preferences
Listo|Terminé|Done
Administración (demo)|Administration (démo)|Administration (demo)
Administración de demostración|Administration de démonstration|Demo administration
Administración|Administration|Administration
← Volver a la tienda|← Retour à la boutique|← Back to the shop
Panel de demostración. Los cambios afectan únicamente a este navegador y no modifican los archivos del proyecto.|Panneau de démonstration. Les modifications ne concernent que ce navigateur et ne modifient pas les fichiers du projet.|Demo panel. Changes only affect this browser and do not modify the project files.
Pedidos de prueba|Commandes test|Test orders
Gestionar catálogo|Gérer le catalogue|Manage catalogue
Precios en CLP por pieza, caja o bandeja, según el producto.|Prix en CLP par pièce, coffret ou plateau, selon le produit.|Prices in CLP per item, box or tray, depending on the product.
Restaurar catálogo|Restaurer le catalogue|Restore catalogue
Todas las colecciones|Toutes les collections|All collections
Buscar por nombre…|Rechercher par nom…|Search by name…
Cargando catálogo…|Chargement du catalogue…|Loading catalogue…
¿Restaurar todos los precios y disponibilidades originales? Los pedidos registrados no cambiarán.|Restaurer tous les prix et disponibilités d'origine ? Les commandes enregistrées ne changeront pas.|Restore all original prices and availability? Recorded orders will not change.
Restaurar|Restaurer|Restore
Consulta y avanza el estado de los pedidos simulados de este navegador.|Consultez et faites avancer les commandes simulées dans ce navigateur.|View and advance the status of simulated orders in this browser.
Precio (CLP)|Prix (CLP)|Price (CLP)
Precio por caja|Prix par coffret|Price per box
Introduce un precio válido en pesos chilenos.|Saisissez un prix valide en pesos chiliens.|Enter a valid price in Chilean pesos.
Cambios guardados.|Modifications enregistrées.|Changes saved.
No se pudieron guardar los cambios.|Impossible d'enregistrer les modifications.|Could not save changes.
Catálogo restaurado.|Catalogue restauré.|Catalogue restored.
No se pudo restaurar el catálogo.|Impossible de restaurer le catalogue.|Could not restore catalogue.
Aún no tienes pedidos de prueba. Confirma un pedido con un perfil de demostración activo.|Vous n'avez pas encore de commandes test. Confirmez une commande avec un profil de démonstration actif.|You have no test orders yet. Confirm an order with an active demo profile.
Avanzar estado simulado|Avancer l'état simulé|Advance simulated status
Estado actualizado.|État mis à jour.|Status updated.
No se pudo actualizar el estado.|Impossible de mettre à jour l'état.|Could not update status.
Se actualizaron los precios de tu carrito.|Les prix de votre panier ont été mis à jour.|Your cart prices have been updated.
Personaliza tu pastel|Personnalisez votre gâteau|Customise your cake
Personaliza tu pastel ↗|Personnalisez votre gâteau ↗|Customise your cake ↗
← Volver a pasteles|← Retour aux gâteaux|← Back to cakes
Personaliza|Personnalisez|Customise
tu pastel.|votre gâteau.|your cake.
Elige los sabores, el tamaño y los detalles de una creación hecha para tu ocasión.|Choisissez les saveurs, la taille et les détails d'une création pour votre occasion.|Choose the flavours, size and details of a creation for your occasion.
Un pastel a tu medida.|Un gâteau sur mesure.|A cake made for you.
Combina el tamaño, el sabor, el relleno y la decoración para una ocasión especial.|Associez taille, saveur, garniture et décoration pour une occasion spéciale.|Combine size, flavour, filling and decoration for a special occasion.
Tu creación|Votre création|Your creation
Precio estimado|Prix estimatif|Estimated price
Estimación de demostración, sin cobro ni pedido real. Los ingredientes y alérgenos se deben confirmar.|Estimation de démonstration, sans paiement ni commande réelle. Les ingrédients et allergènes restent à confirmer.|Demo estimate, with no payment or real order. Ingredients and allergens must be confirmed.
Consultar mi pastel ↗|Demander un devis ↗|Enquire about my cake ↗
Restablecer selección|Réinitialiser la sélection|Reset selection
Incluido|Inclus|Included
Completa todas las opciones.|Sélectionnez toutes les options.|Complete all options.
Activa JavaScript para personalizar tu pastel.|Activez JavaScript pour personnaliser votre gâteau.|Enable JavaScript to customise your cake.
Tamaño|Taille|Size
Bizcocho|Génoise|Sponge
Relleno|Garniture|Filling
Decoración|Décoration|Decoration
6–8 porciones|6–8 parts|6–8 servings
10–12 porciones|10–12 parts|10–12 servings
15–18 porciones|15–18 parts|15–18 servings
Bizcocho de vainilla|Génoise à la vanille|Vanilla sponge
Bizcocho de chocolate|Génoise au chocolat|Chocolate sponge
Bizcocho de limón|Génoise au citron|Lemon sponge
Crema de vainilla|Crème à la vanille|Vanilla cream
Crema de chocolate|Crème au chocolat|Chocolate cream
Crema de frambuesa|Crème à la framboise|Raspberry cream
Decoración clásica|Décoration classique|Classic decoration
Frutos rojos|Fruits rouges|Red berries
Flores de crema|Fleurs en crème|Cream flowers
Subtotal|Sous-total|Subtotal
Descuento|Remise|Discount
Código de descuento|Code de réduction|Discount code
Ej. SUCRE10|Ex. SUCRE10|E.g. SUCRE10
Aplicar|Appliquer|Apply
Cupones de prueba: SUCRE10 (10%) o BIENVENUE15 (15%). No acumulables.|Codes de démonstration : SUCRE10 (10 %) ou BIENVENUE15 (15 %). Non cumulables.|Demo codes: SUCRE10 (10%) or BIENVENUE15 (15%). Cannot be combined.
Cupón aplicado|Code appliqué|Coupon applied
Quitar cupón|Retirer le code|Remove coupon
Cupón aplicado correctamente.|Code appliqué avec succès.|Coupon applied successfully.
El código no es válido.|Ce code n'est pas valide.|This code is invalid.
No se pudo guardar el cupón.|Impossible d'enregistrer le code.|Could not save the coupon.
No se pudo quitar el cupón.|Impossible de retirer le code.|Could not remove the coupon.
Cupón eliminado.|Code retiré.|Coupon removed.
El cupón cambió. Revisa el total antes de confirmar.|Le code a changé. Vérifiez le total avant de confirmer.|The coupon changed. Review the total before confirming.
Vistos recientemente|Vus récemment|Recently viewed
Vuelve a las creaciones que consultaste.|Retrouvez les créations que vous avez consultées.|Return to the creations you viewed.
Borrar historial de visitas|Effacer l'historique des visites|Clear viewing history
Historial de visitas eliminado.|Historique des visites effacé.|Viewing history cleared.
No se pudo borrar el historial de este navegador.|Impossible d'effacer l'historique de ce navigateur.|Could not clear this browser's viewing history.
Comprobante de pedido|Reçu de commande|Order receipt
Comprobante no disponible|Reçu indisponible|Receipt unavailable
Abre el comprobante desde un pedido confirmado o desde tu historial de demostración.|Ouvrez le reçu depuis une commande confirmée ou votre historique de démonstration.|Open the receipt from a confirmed order or your demo history.
Ver mis pedidos|Voir mes commandes|View my orders
Demostración · Sin validez fiscal|Démonstration · Sans valeur fiscale|Demonstration · No fiscal validity
Referencia|Référence|Reference
Fecha|Date|Date
Producto|Produit|Product
Precio|Prix|Price
Importe|Montant|Amount
Total simulado|Total simulé|Simulated total
Este documento pertenece a un proyecto académico. No acredita ningún pago, venta, envío ni obligación de entrega.|Ce document fait partie d'un projet scolaire. Il n'atteste aucun paiement, vente, envoi ni obligation de livraison.|This document is part of a school project. It does not certify any payment, sale, shipment or delivery obligation.
Imprimir / guardar PDF|Imprimer / enregistrer en PDF|Print / save PDF
Ver comprobante ↗|Voir le reçu ↗|View receipt ↗
Activa JavaScript para consultar el comprobante de demostración.|Activez JavaScript pour consulter le reçu de démonstration.|Enable JavaScript to view the demo receipt.
Reserva tu mesa|Réservez votre table|Book your table
Reserva|Réservez|Book
tu mesa.|votre table.|your table.
Reservar mesa|Réserver une table|Book a table
Reservar mesa ↗|Réserver une table ↗|Book a table ↗
Una mesa para ti.|Une table pour vous.|A table for you.
Elige el día y la hora de tu próxima visita de demostración.|Choisissez le jour et l'heure de votre prochaine visite de démonstration.|Choose the date and time of your next demo visit.
Una pausa dulce, una buena conversación y tus creaciones favoritas.|Une pause gourmande, une belle conversation et vos créations préférées.|A sweet break, good conversation and your favorite creations.
Elige tu visita|Choisissez votre visite|Plan your visit
Selecciona una fecha y un horario para tu reserva de prueba.|Sélectionnez une date et une heure pour votre réservation de démonstration.|Select a date and time for your demo booking.
Fecha de visita|Date de visite|Visit date
Personas|Personnes|Guests
Horario disponible|Horaire disponible|Available time
Confirmar reserva ↗|Confirmer la réservation ↗|Confirm booking ↗
Activa JavaScript para simular una reserva.|Activez JavaScript pour simuler une réservation.|Enable JavaScript to simulate a booking.
Horario de atención|Horaires d'ouverture|Opening hours
Duración de la visita|Durée de la visite|Visit duration
2 horas|2 heures|2 hours
Capacidad por mesa|Capacité par table|Capacity per table
1 – 6 personas|1 – 6 personnes|1 – 6 guests
Ubicación ficticia|Lieu fictif|Fictional location
Proyecto académico. Las reservas se guardan solo en este navegador. No se requiere iniciar sesión ni introducir datos personales.|Projet scolaire. Les réservations sont enregistrées uniquement dans ce navigateur. Aucune connexion ni donnée personnelle requise.|School project. Bookings are saved only in this browser. No sign-in or personal data required.
Mis reservas|Mes réservations|My bookings
Todavía no tienes reservas.|Vous n'avez pas encore de réservation.|You have no bookings yet.
No hay mesas disponibles en este horario.|Aucune table disponible à cette heure.|No tables available at this time.
1 mesa disponible|1 table disponible|1 available table
2 mesas disponibles|2 tables disponibles|2 available tables
3 mesas disponibles|3 tables disponibles|3 available tables
4 mesas disponibles|4 tables disponibles|4 available tables
Confirmada|Confirmée|Confirmed
Cancelada|Annulée|Cancelled
Pasada|Passée|Past
Cancelar reserva|Annuler la réservation|Cancel booking
No se pudo cancelar la reserva.|Impossible d'annuler la réservation.|Could not cancel the booking.
Reserva cancelada.|Réservation annulée.|Booking cancelled.
No se pudo guardar la reserva.|Impossible d'enregistrer la réservation.|Could not save the booking.
Revisa la fecha, el horario y la cantidad de personas.|Vérifiez la date, l'heure et le nombre de personnes.|Check the date, time and number of guests.
¡Reserva confirmada! Consulta el resumen en Mis reservas.|Réservation confirmée ! Consultez le résumé dans Mes réservations.|Booking confirmed! View the summary in My bookings.
Borrar historial|Effacer l'historique|Clear history
¿Borrar todas las reservas de este navegador? Las mesas reservadas quedarán libres. Esta acción no se puede deshacer.|Effacer toutes les réservations de ce navigateur ? Les tables réservées seront libérées. Cette action est irréversible.|Delete all bookings in this browser? Reserved tables will become available. This action cannot be undone.
Conservar reservas|Conserver les réservations|Keep bookings
Sí, borrar historial|Oui, effacer l'historique|Yes, clear history
Historial de reservas eliminado.|Historique des réservations effacé.|Booking history cleared.
No se pudo borrar el historial de reservas.|Impossible d'effacer l'historique des réservations.|Could not clear booking history.
Colecciones especiales|Collections spéciales|Special collections
especiales.|spéciales.|special.
Descubre nuestros postres favoritos a través de tres selecciones de sabores.|Découvrez nos desserts préférés à travers trois sélections de saveurs.|Discover our favorite desserts through three flavor collections.
Selecciones especiales|Sélections spéciales|Special selections
Para quienes disfrutan de las notas intensas del cacao.|Pour les amateurs de notes intenses de cacao.|For those who enjoy the intense notes of cocoa.
Sabores delicados con un toque fresco y frutal.|Des saveurs délicates aux notes fraîches et fruitées.|Delicate flavors with a fresh, fruity touch.
Creaciones de inspiración francesa que nunca pasan de moda.|Des créations d'inspiration française toujours intemporelles.|Timeless French-inspired creations.
Ver producto ↗|Voir le produit ↗|View product ↗
Sabores de temporada|Saveurs de saison|Seasonal flavors
Descubre también nuestra edición de temporada.|Découvrez aussi notre édition de saison.|Discover our seasonal edition too.
Encuentra tu próxima favorita.|Trouvez votre prochaine création préférée.|Find your next favorite.
Explora nuestras selecciones de chocolate, frutas y clásicos franceses.|Explorez nos sélections chocolatées, fruitées et classiques françaises.|Explore our chocolate, fruit and French classic selections.
Ver colecciones especiales ↗|Voir les collections spéciales ↗|View special collections ↗
Apariencia|Apparence|Appearance
Elige los colores de la tienda.|Choisissez les couleurs de la boutique.|Choose the shop's colors.
Modo oscuro|Mode sombre|Dark mode
Modo claro|Mode clair|Light mode
Tarjetas de regalo|Cartes cadeaux|Gift cards
Regala la libertad de elegir entre nuestras creaciones.|Offrez la liberté de choisir parmi nos créations.|Give the freedom to choose from our creations.
Vista previa de la tarjeta|Aperçu de la carte|Card preview
Un dulce detalle|Une douce attention|A sweet gesture
Demostración · Sin valor monetario|Démonstration · Sans valeur monétaire|Demo · No monetary value
Personaliza tu tarjeta|Personnalisez votre carte|Customize your card
Importe de ejemplo|Montant fictif|Example amount
Diseño|Design|Design
Chocolate y oro|Chocolat et or|Chocolate and gold
Cereza y crema|Cerise et crème|Cherry and cream
Marfil y caramelo|Ivoire et caramel|Ivory and caramel
Dedicatoria|Dédicace|Dedication
Feliz cumpleaños|Joyeux anniversaire|Happy birthday
Gracias por todo|Merci pour tout|Thank you for everything
Generar tarjeta de prueba ↗|Créer une carte de démonstration ↗|Create demo card ↗
Sin compras ni pagos reales. Los códigos y saldos existen únicamente en este navegador y solo sirven para simular pedidos.|Aucun achat ni paiement réel. Les codes et les soldes existent uniquement dans ce navigateur et servent à simuler des commandes.|No real purchases or payments. Codes and balances exist only in this browser and are for simulated orders.
Activa JavaScript para generar una tarjeta de prueba.|Activez JavaScript pour créer une carte de démonstration.|Enable JavaScript to create a demo card.
Mis tarjetas|Mes cartes|My cards
Introduce el código de una tarjeta en el resumen del pedido. El saldo restante se conserva para la próxima simulación.|Saisissez le code d'une carte dans le récapitulatif de commande. Le solde restant est conservé pour la prochaine simulation.|Enter a card code in the order summary. The remaining balance is saved for your next simulated order.
Todavía no tienes tarjetas.|Vous n'avez pas encore de carte.|You have no cards yet.
Ir al resumen del pedido ↗|Voir le récapitulatif de commande ↗|Go to order summary ↗
Eliminar tarjetas sin saldo|Supprimer les cartes épuisées|Remove empty cards
Saldo disponible|Solde disponible|Available balance
Código de tarjeta|Code de la carte|Card code
Copiar código|Copier le code|Copy code
Código copiado.|Code copié.|Code copied.
Código seleccionado. Usa Ctrl + C para copiarlo.|Code sélectionné. Utilisez Ctrl + C pour le copier.|Code selected. Press Ctrl + C to copy it.
No se pudieron eliminar las tarjetas.|Impossible de supprimer les cartes.|Could not remove cards.
Tarjetas sin saldo eliminadas.|Cartes épuisées supprimées.|Empty cards removed.
¡Tarjeta creada! Encuentra su código en Mis tarjetas.|Carte créée ! Retrouvez son code dans Mes cartes.|Card created! Find its code in My cards.
Has alcanzado el límite de 50 tarjetas de prueba. Elimina las tarjetas sin saldo.|Vous avez atteint la limite de 50 cartes de démonstration. Supprimez les cartes épuisées.|You have reached the limit of 50 demo cards. Remove empty cards.
No se pudo generar la tarjeta.|Impossible de créer la carte.|Could not create the card.
Un regalo para endulzar el día.|Un cadeau pour adoucir la journée.|A gift to sweeten the day.
Personaliza una tarjeta de regalo de demostración.|Personnalisez une carte cadeau de démonstration.|Customize a demo gift card.
Ver tarjetas de regalo ↗|Voir les cartes cadeaux ↗|View gift cards ↗
Saldo utilizado|Solde utilisé|Balance used
Tarjeta aplicada|Carte appliquée|Card applied
Cupón o tarjeta de regalo|Code promo ou carte cadeau|Coupon or gift card
Cupones de prueba: SUCRE10 (10%) o BIENVENUE15 (15%). También puedes aplicar una tarjeta de regalo. No acumulables.|Codes de démonstration : SUCRE10 (10 %) ou BIENVENUE15 (15 %). Vous pouvez aussi utiliser une carte cadeau. Non cumulables.|Demo coupons: SUCRE10 (10%) or BIENVENUE15 (15%). You can also apply a gift card. Cannot be combined.
Quitar código|Retirer le code|Remove code
Código aplicado correctamente.|Code appliqué avec succès.|Code applied successfully.
El código o saldo cambió. Revisa el total antes de confirmar.|Le code ou le solde a changé. Vérifiez le total avant de confirmer.|The code or balance changed. Review the total before confirming.
No se pudo utilizar el saldo. Revisa el código antes de confirmar.|Impossible d'utiliser le solde. Vérifiez le code avant de confirmer.|Could not use the balance. Check the code before confirming.
Código eliminado.|Code retiré.|Code removed.
No se pudo guardar el código.|Impossible d'enregistrer le code.|Could not save the code.
No se pudo quitar el código.|Impossible de retirer le code.|Could not remove the code.
Ediciones especiales|Éditions spéciales|Special editions
Ediciones|Éditions|Editions
Creaciones para celebrar los pequeños y grandes acontecimientos.|Des créations pour célébrer les petits et grands événements.|Creations to celebrate small and big occasions.
Colecciones especiales /|Collections spéciales /|Special collections /
Ver ediciones especiales ↗|Voir les éditions spéciales ↗|View special editions ↗
Navidad con Sucré Cherry|Noël avec Sucré Cherry|Christmas with Sucré Cherry
Descubre también nuestra colección de Noël.|Découvrez aussi notre collection de Noël.|Discover our Noël collection too.
Detalles de chocolate, cereza y frambuesa para compartir.|Des attentions au chocolat, à la cerise et à la framboise à partager.|Chocolate, cherry and raspberry treats to share.
Corazón de chocolate|Cœur au chocolat|Chocolate heart
Mousse de chocolate con una cobertura delicada de cacao.|Mousse au chocolat avec un délicat enrobage de cacao.|Chocolate mousse with a delicate cocoa coating.
Tartaleta de cereza|Tartelette à la cerise|Cherry tartlet
Base crujiente con crema de vainilla y cerezas.|Fond croustillant, crème à la vanille et cerises.|Crisp pastry with vanilla cream and cherries.
Éclair de frambuesa y rosa|Éclair framboise et rose|Raspberry and rose éclair
Masa choux con crema de frambuesa y un toque floral.|Pâte à choux, crème de framboise et une note florale.|Choux pastry with raspberry cream and a floral note.
Una selección inspirada en la luz, las flores y los sabores frescos de primavera.|Une sélection inspirée de la lumière, des fleurs et des saveurs fraîches du printemps.|A selection inspired by spring light, flowers and fresh flavors.
Tarta de fresa y pistacho|Tarte fraise et pistache|Strawberry and pistachio tart
Masa dorada con crema de pistacho y fresas.|Pâte dorée, crème de pistache et fraises.|Golden pastry with pistachio cream and strawberries.
Cupcake de lavanda y limón|Cupcake lavande et citron|Lavender and lemon cupcake
Bizcocho de limón con una crema de notas florales.|Gâteau au citron avec une crème aux notes florales.|Lemon cake with a floral-noted cream.
Milhojas de durazno|Mille-feuille à la pêche|Peach mille-feuille
Capas de hojaldre, crema suave y duraznos.|Feuilletage, crème légère et pêches.|Layers of puff pastry, soft cream and peaches.
Creaciones festivas para celebrar un momento especial.|Des créations festives pour célébrer un moment spécial.|Festive creations for a special occasion.
Pastel de chocolate y avellanas|Gâteau chocolat et noisettes|Chocolate and hazelnut cake
Porción de pastel con capas de chocolate y crema de avellanas.|Part de gâteau au chocolat et à la crème de noisettes.|A slice of layered chocolate cake with hazelnut cream.
Cupcake de caramelo y vainilla|Cupcake caramel et vanille|Caramel and vanilla cupcake
Bizcocho de vainilla con crema y un toque de caramelo.|Gâteau à la vanille, crème et une touche de caramel.|Vanilla cake with cream and a touch of caramel.
Tartaleta de praliné|Tartelette au praliné|Praline tartlet
Una base crujiente con crema de praliné y cacao.|Fond croustillant à la crème de praliné et cacao.|A crisp pastry base with praline and cocoa cream.
Descubre los beneficios de tu perfil de demostración.|Découvrez les avantages de votre profil de démonstration.|Discover the benefits of your demo profile.
Accede a tu cuenta de prueba|Accédez à votre compte de démonstration|Access your demo account
Inicia sesión con tu perfil de demostración para consultar tus puntos.|Connectez-vous à votre profil de démonstration pour consulter vos points.|Sign in with your demo profile to view your points.
Puntos disponibles|Points disponibles|Available points
Puntos históricos|Points historiques|Lifetime points
Progreso de nivel|Progression du niveau|Level progress
Recompensa de prueba|Récompense de démonstration|Demo reward
Canjea 100 puntos por un cupón de un solo uso.|Échangez 100 points contre un code à usage unique.|Redeem 100 points for a single-use coupon.
Canjear recompensa ↗|Échanger une récompense ↗|Redeem reward ↗
Los códigos no son acumulables y no tienen valor real.|Les codes ne sont pas cumulables et n'ont aucune valeur réelle.|Codes cannot be combined and have no real value.
Niveles del club|Niveaux du club|Club tiers
Mis recompensas|Mes récompenses|My rewards
Aplica un código disponible en el resumen del pedido de prueba.|Appliquez un code disponible dans le récapitulatif de commande de démonstration.|Apply an available code in the demo order summary.
Aún no tienes recompensas.|Vous n'avez pas encore de récompenses.|You have no rewards yet.
Movimientos de puntos|Historique des points|Points activity
Todavía no hay movimientos.|Aucun mouvement pour le moment.|No activity yet.
Se acredita 1 punto ficticio por cada $100 del total simulado de los nuevos pedidos confirmados con una sesión de prueba activa. El saldo se guarda solamente en este navegador. No se realizan pagos ni se otorgan beneficios reales.|Un point fictif est crédité pour chaque tranche de 100 $ du total simulé des nouvelles commandes confirmées avec une session de démonstration active. Le solde est enregistré uniquement dans ce navigateur. Aucun paiement ni avantage réel.|One fictional point is earned for every $100 of the simulated total of new orders confirmed with an active demo session. The balance is stored only in this browser. No real payments or benefits.
Activa JavaScript para consultar el club de demostración.|Activez JavaScript pour consulter le club de démonstration.|Enable JavaScript to view the demo club.
Ver Club Sucré ↗|Voir Club Sucré ↗|View Club Sucré ↗
Utilizada|Utilisée|Used
Recompensa disponible|Récompense disponible|Available reward
Puedes copiar el código manualmente.|Vous pouvez copier le code manuellement.|You can copy the code manually.
Aplicar código|Appliquer le code|Apply code
No se pudo aplicar la recompensa.|Impossible d'appliquer la récompense.|Could not apply the reward.
Pedido confirmado|Commande confirmée|Order confirmed
Canje de recompensa|Échange de récompense|Reward redemption
¡Recompensa creada! Consulta Mis recompensas.|Récompense créée ! Consultez Mes récompenses.|Reward created! View My rewards.
No tienes suficientes puntos.|Vous n'avez pas assez de points.|You do not have enough points.
No se pudo canjear la recompensa.|Impossible d'échanger la récompense.|Could not redeem the reward.
No se pudieron guardar los puntos del club.|Impossible d'enregistrer les points du club.|Could not save club points.
No se pudo utilizar la recompensa. Revisa el código.|Impossible d'utiliser la récompense. Vérifiez le code.|Could not use the reward. Check the code.
Cupones de prueba: SUCRE10 (10%) o BIENVENUE15 (15%). También puedes aplicar una tarjeta de regalo o una recompensa del Club Sucré. No acumulables.|Codes de démonstration : SUCRE10 (10 %) ou BIENVENUE15 (15 %). Vous pouvez également appliquer une carte cadeau ou une récompense Club Sucré. Non cumulables.|Demo coupons: SUCRE10 (10%) or BIENVENUE15 (15%). You can also apply a gift card or Club Sucré reward. Cannot be combined.
Comparador|Comparateur|Compare products
Compara tus favoritos|Comparez vos favoris|Compare your favorites
Consulta hasta tres productos del catálogo para encontrar tu próxima elección.|Consultez jusqu'à trois produits du catalogue pour faire votre prochain choix.|Compare up to three catalog products to find your next choice.
Vaciar comparador|Vider le comparateur|Clear comparison
¿Quitar todos los productos del comparador?|Retirer tous les produits du comparateur ?|Remove all products from the comparison?
Conservar selección|Conserver la sélection|Keep selection
Sí, vaciar comparador|Oui, vider le comparateur|Yes, clear comparison
Aún no has seleccionado productos.|Vous n'avez pas encore sélectionné de produits.|You have not selected any products yet.
Usa el botón Comparar en las tarjetas del catálogo.|Utilisez le bouton Comparer sur les fiches du catalogue.|Use the Compare button on catalog cards.
Explorar pasteles ↗|Découvrir les gâteaux ↗|Explore cakes ↗
Productos seleccionados|Produits sélectionnés|Selected products
Los precios corresponden a la presentación indicada. Si se trata de una bandeja, el importe pertenece a la bandeja completa.|Les prix correspondent à la présentation indiquée. Pour un plateau, le prix concerne le plateau entier.|Prices reflect the listed presentation. For trays, the price is for the full tray.
Activa JavaScript para utilizar el comparador.|Activez JavaScript pour utiliser le comparateur.|Enable JavaScript to use the comparison tool.
Ver comparación ↗|Voir la comparaison ↗|View comparison ↗
Comparar|Comparer|Compare
✓ En comparación|✓ Dans la comparaison|✓ In comparison
Puedes comparar hasta tres productos. Quita uno antes de añadir otro.|Vous pouvez comparer jusqu'à trois produits. Retirez-en un avant d'en ajouter un autre.|You can compare up to three products. Remove one before adding another.
Producto añadido al comparador.|Produit ajouté au comparateur.|Product added to comparison.
Producto quitado del comparador.|Produit retiré du comparateur.|Product removed from comparison.
No se pudo guardar la selección.|Impossible d'enregistrer la sélection.|Could not save the selection.
Comparador vacío.|Comparateur vidé.|Comparison cleared.
Presentación|Format|Presentation
Pieza individual|Pièce individuelle|Individual item
Caja|Boîte|Box
Quitar|Retirer|Remove
← Explorar colecciones|← Découvrir les collections|← Explore collections
Descripción|Description|Description
Ingredientes|Ingrédients|Ingredients
Alérgenos|Allergènes|Allergens
Información por confirmar.|Informations à confirmer.|Information to be confirmed.
Consulta antes de comprar.|Renseignez-vous avant de commander.|Ask before ordering.
Algunos datos corresponden a la última selección. Consulta el producto original para confirmarlos.|Certaines données proviennent de la dernière sélection. Consultez le produit original pour les confirmer.|Some details are from the last selection. View the original product to confirm them.
Calendario de eventos|Calendrier des événements|Events calendar
Calendario de eventos ↗|Calendrier des événements ↗|Events calendar ↗
Descubre las próximas celebraciones y ediciones especiales.|Découvrez les prochaines célébrations et éditions spéciales.|Discover upcoming celebrations and special editions.
Calendario de demostración: las actividades y las fechas de lanzamiento son ilustrativas.|Calendrier de démonstration : les activités et dates de lancement sont illustratives.|Demo calendar: activities and launch dates are illustrative.
Activa JavaScript para consultar el calendario.|Activez JavaScript pour consulter le calendrier.|Enable JavaScript to view the calendar.
Volver a pedir ↗|Commander à nouveau ↗|Order again ↗
Revisar productos del pedido|Vérifier les produits de la commande|Review order products
Se usan precios y disponibilidad actuales. No se repiten los descuentos del pedido anterior.|Les prix et disponibilités actuels s’appliquent. Les réductions de l’ancienne commande ne sont pas réutilisées.|Current prices and availability apply. Previous order discounts are not reused.
Subtotal a añadir (sin descuentos)|Sous-total à ajouter (sans réduction)|Subtotal to add (before discounts)
Confirmar y añadir al carrito|Confirmer et ajouter au panier|Confirm and add to cart
Ver carrito ↗|Voir le panier ↗|View cart ↗
Cantidad anterior|Quantité précédente|Previous quantity
Para añadir|À ajouter|To add
Precio actual por presentación|Prix actuel par conditionnement|Current price per pack
Precio anterior por presentación|Prix précédent par conditionnement|Previous price per pack
Unidades por bandeja|Unités par plateau|Items per tray
No se pudo identificar este producto del historial.|Impossible d’identifier ce produit de l’historique.|Could not identify this product from order history.
La presentación del historial no es compatible.|Le conditionnement de l’historique est incompatible.|The historic pack size is incompatible.
No disponible actualmente.|Actuellement indisponible.|Currently unavailable.
No se encontró un precio o presentación actual.|Le prix ou le conditionnement actuel est introuvable.|Current price or pack size not found.
No se pudo consultar el catálogo. Abre el proyecto con Live Server.|Impossible de consulter le catalogue. Ouvrez le projet avec Live Server.|Could not access the catalog. Open the project with Live Server.
Cambió la cantidad por bandeja o presentación. Consulta el producto.|La quantité par plateau ou le conditionnement a changé. Consultez le produit.|The tray quantity or pack size changed. Check the product.
La presentación del carrito es diferente. Revisa el producto.|Le conditionnement du panier est différent. Vérifiez le produit.|The cart pack size differs. Check the product.
Se alcanzó el límite del carrito.|La limite du panier a été atteinte.|The cart limit was reached.
No hay productos recuperables en este pedido.|Aucun produit récupérable dans cette commande.|No products can be recovered from this order.
Consultando el catálogo actual…|Consultation du catalogue actuel…|Checking the current catalog…
No se pudo consultar el carrito.|Impossible de consulter le panier.|Could not access the cart.
Este pedido ya no está disponible.|Cette commande n’est plus disponible.|This order is no longer available.
Revisa los productos antes de añadirlos.|Vérifiez les produits avant de les ajouter.|Review the products before adding them.
No hay productos disponibles para añadir.|Aucun produit disponible à ajouter.|No available products to add.
Comprobando precios y disponibilidad…|Vérification des prix et disponibilités…|Checking prices and availability…
¡Productos añadidos al carrito! Revisa tu selección cuando quieras.|Produits ajoutés au panier ! Consultez votre sélection quand vous le souhaitez.|Products added to your cart! Review your selection whenever you like.
Los productos o el carrito cambiaron. Revisa la selección actualizada.|Les produits ou le panier ont changé. Vérifiez la sélection actualisée.|The products or cart changed. Review the updated selection.
No se añadieron productos.|Aucun produit ajouté.|No products were added.
Pedido anterior|Commande précédente|Previous order
No se pudo guardar el carrito.|Impossible d’enregistrer le panier.|Could not save the cart.
Favoritos compartidos|Favoris partagés|Shared favourites
Una selección de creaciones para descubrir y compartir.|Une sélection de créations à découvrir et partager.|A selection of creations to discover and share.
Copiar enlace|Copier le lien|Copy link
Guardar lista en mis favoritos|Enregistrer la liste dans mes favoris|Save list to my favourites
Ver mis favoritos ↗|Voir mes favoris ↗|View my favourites ↗
Enlace de la selección|Lien de la sélection|Selection link
No hay productos para mostrar.|Aucun produit à afficher.|No products to display.
Abre un enlace válido o explora nuestras colecciones.|Ouvrez un lien valide ou découvrez nos collections.|Open a valid link or explore our collections.
Activa JavaScript para consultar esta selección.|Activez JavaScript pour consulter cette sélection.|Enable JavaScript to view this selection.
Compartir favoritos ↗|Partager les favoris ↗|Share favourites ↗
Elige los favoritos que quieres compartir|Choisissez les favoris à partager|Choose the favourites to share
El enlace contiene solo la selección de productos; no comparte tu alias, carrito ni historial.|Le lien contient uniquement les produits sélectionnés ; ni votre pseudo, ni votre panier, ni votre historique ne sont partagés.|The link contains only selected products; your alias, cart and history are not shared.
Seleccionar todos|Tout sélectionner|Select all
Deseleccionar todos|Tout désélectionner|Deselect all
Ver lista compartida ↗|Voir la liste partagée ↗|View shared list ↗
En Live Server, el enlace solo funcionará si la otra persona puede acceder a esa dirección. Para compartir fuera de tu equipo, publica el sitio.|Avec Live Server, le lien ne fonctionne que si l’autre personne peut accéder à cette adresse. Pour le partager hors de votre ordinateur, publiez le site.|With Live Server, the link works only if the recipient can access that address. Publish the site to share outside your computer.
¡Enlace copiado!|Lien copié !|Link copied!
Selecciona el enlace y cópialo manualmente.|Sélectionnez le lien et copiez-le manuellement.|Select the link and copy it manually.
Abre la página con Live Server o desde tu sitio publicado.|Ouvrez la page avec Live Server ou depuis votre site publié.|Open the page using Live Server or your published site.
Selecciona al menos un producto.|Sélectionnez au moins un produit.|Select at least one product.
Lista guardada ✓|Liste enregistrée ✓|List saved ✓
No se pudieron verificar todos los precios. Consulta los productos originales.|Tous les prix n’ont pas pu être vérifiés. Consultez les produits originaux.|Not all prices could be verified. View the original products.
¡Lista guardada! Tus favoritos anteriores se conservaron.|Liste enregistrée ! Vos favoris précédents ont été conservés.|List saved! Your previous favourites were kept.
Estos productos ya estaban en tus favoritos.|Ces produits figuraient déjà dans vos favoris.|These products were already in your favourites.
Galería|Galerie|Gallery
El arte en cada detalle|L’art dans chaque détail|Art in every detail
Explora nuestras creaciones y descubre de cerca cada detalle.|Explorez nos créations et découvrez chaque détail de près.|Explore our creations and discover every detail up close.
Galería de creaciones|Galerie des créations|Gallery of creations
Filtrar fotografías|Filtrer les photos|Filter photographs
Todas|Toutes|All
Cargando fotografías…|Chargement des photos…|Loading photographs…
No hay fotografías disponibles en esta colección.|Aucune photo disponible dans cette collection.|No photographs available in this collection.
No se pudieron consultar todas las colecciones. Inténtalo de nuevo con conexión.|Certaines collections n’ont pas pu être consultées. Réessayez avec une connexion.|Some collections could not be loaded. Try again when connected.
Cerrar galería|Fermer la galerie|Close gallery
Fotografía anterior|Photo précédente|Previous photograph
Fotografía siguiente|Photo suivante|Next photograph
Ver galería ↗|Voir la galerie ↗|View gallery ↗
Ampliar fotografía|Agrandir la photo|Enlarge photograph
Recomendaciones|Recommandations|Recommendations
Encuentra tu próximo favorito|Trouvez votre prochain favori|Find your next favourite
Una elección a tu gusto|Un choix à votre goût|A choice to your taste
Elige los sabores que te gustan y descubre creaciones de nuestro catálogo.|Choisissez vos saveurs préférées et découvrez nos créations.|Choose the flavours you enjoy and discover creations from our catalogue.
¿Qué sabores te apetecen?|Quelles saveurs vous tentent ?|Which flavours appeal to you?
Elige uno o varios. Si no eliges ninguno, te mostraremos una selección variada.|Choisissez-en une ou plusieurs. Sans choix, nous vous proposerons une sélection variée.|Choose one or more. If you choose none, we will show you a varied selection.
Frutas|Fruits|Fruit
Cítricos|Agrumes|Citrus
Frutos secos|Fruits à coque|Nuts
Caramelo|Caramel|Caramel
¿Qué tipo de producto prefieres?|Quel type de produit préférez-vous ?|What kind of product do you prefer?
Encontrar recomendaciones ↗|Trouver des recommandations ↗|Find recommendations ↗
Limpiar selección|Effacer la sélection|Clear selection
Creaciones para ti|Des créations pour vous|Creations for you
Ver más recomendaciones|Voir plus de recommandations|See more recommendations
Las coincidencias se basan en los nombres y descripciones. Consulta los ingredientes y alérgenos en la ficha del producto. Disponibilidad y precios de demostración.|Les correspondances reposent sur les noms et descriptions. Consultez les ingrédients et allergènes sur la fiche produit. Disponibilité et prix de démonstration.|Matches are based on names and descriptions. Check ingredients and allergens in the product details. Demo availability and prices.
Activa JavaScript para utilizar el recomendador.|Activez JavaScript pour utiliser les recommandations.|Enable JavaScript to use recommendations.
No encontramos coincidencias. Prueba otros sabores o elige otra colección.|Aucune correspondance. Essayez d’autres saveurs ou une autre collection.|No matches. Try different flavours or another collection.
No se pudo cargar el catálogo. Abre la tienda con Live Server o vuelve a conectarte.|Impossible de charger le catalogue. Ouvrez la boutique avec Live Server ou reconnectez-vous.|Could not load the catalogue. Open the store with Live Server or reconnect.
Algunas colecciones no se pudieron consultar.|Certaines collections n’ont pas pu être consultées.|Some collections could not be loaded.
Coincidencias|Correspondances|Matches
Encuentra tu favorito ↗|Trouvez votre favori ↗|Find your favourite ↗
Buscar en la carta|Rechercher dans la carte|Search the menu
Busca un producto o categoría…|Recherchez un produit ou une catégorie…|Search for an item or category…
Limpiar búsqueda|Effacer la recherche|Clear search
No encontramos productos con esa búsqueda.|Aucun produit ne correspond à cette recherche.|No items match your search.
Bandejas personalizadas|Plateaux personnalisés|Custom trays
Bandeja personalizada|Plateau personnalisé|Custom tray
Tu bandeja personalizada|Votre plateau personnalisé|Your custom tray
Combina tus creaciones favoritas|Combinez vos créations préférées|Combine your favourite creations
Elige el tamaño de tu bandeja y completa cada espacio con un postre de nuestro catálogo.|Choisissez la taille du plateau et remplissez chaque emplacement avec une création du catalogue.|Choose your tray size and fill each space with a dessert from our catalogue.
Tamaño de la bandeja|Taille du plateau|Tray size
6 piezas|6 pièces|6 pieces
12 piezas|12 pièces|12 pieces
Elige tus postres|Choisissez vos desserts|Choose your desserts
No hay productos disponibles en esta colección.|Aucun produit disponible dans cette collection.|No products available in this collection.
Piezas seleccionadas|Pièces sélectionnées|Selected pieces
Total de la bandeja|Total du plateau|Tray total
Añadir bandeja al carrito ↗|Ajouter le plateau au panier ↗|Add tray to cart ↗
Vaciar selección|Vider la sélection|Clear selection
El carrito mostrará los postres por separado. Precios de demostración, sin cargo adicional por bandeja.|Le panier affichera les desserts séparément. Prix de démonstration, sans supplément pour le plateau.|The cart lists desserts separately. Demo prices, no extra tray charge.
Activa JavaScript para personalizar tu bandeja.|Activez JavaScript pour personnaliser votre plateau.|Enable JavaScript to customise your tray.
Quita algunas piezas para reducir el tamaño.|Retirez quelques pièces pour réduire la taille.|Remove some pieces to reduce the size.
Comprobando disponibilidad…|Vérification de la disponibilité…|Checking availability…
Bandeja añadida al carrito.|Plateau ajouté au panier.|Tray added to cart.
Cambió el precio, la disponibilidad o el límite del carrito. Revisa tu selección antes de añadirla.|Le prix, la disponibilité ou la limite du panier a changé. Vérifiez votre sélection avant de l’ajouter.|The price, availability or cart limit changed. Review your selection before adding it.
No se pudo añadir la bandeja.|Impossible d’ajouter le plateau.|Could not add the tray.
Completa la bandeja antes de añadirla.|Complétez le plateau avant de l’ajouter.|Fill the tray before adding it.
Arma una bandeja ↗|Composez un plateau ↗|Build a tray ↗
Complementos|Accessoires|Extras
Un detalle más para regalar|Une attention de plus à offrir|One more detail for your gift
Personaliza la presentación de tu pedido con pequeños detalles para cada ocasión.|Personnalisez la présentation de votre commande avec de petites attentions pour chaque occasion.|Personalise your order presentation with small details for every occasion.
Complementos de regalo|Accessoires cadeaux|Gift extras
Tarjeta de dedicatoria|Carte de dédicace|Greeting card
Una tarjeta para acompañar el regalo con un mensaje escrito a mano.|Une carte pour accompagner le cadeau d’un message manuscrit.|A card to accompany a gift with a handwritten message.
Velas de cumpleaños|Bougies d’anniversaire|Birthday candles
Un pequeño conjunto de velas decorativas para celebraciones.|Un petit ensemble de bougies décoratives pour les célébrations.|A small set of decorative candles for celebrations.
Envoltorio de regalo|Emballage cadeau|Gift wrapping
Una presentación especial para entregar tus creaciones como regalo.|Une présentation spéciale pour offrir vos créations.|A special presentation for giving your creations as a gift.
Volver al pedido ↗|Revenir à la commande ↗|Return to order ↗
Precios de demostración en pesos chilenos.|Prix de démonstration en pesos chiliens.|Demo prices in Chilean pesos.
Añadir complementos ↗|Ajouter des accessoires ↗|Add extras ↗
Listas de deseos|Listes de souhaits|Wishlists
Una selección para cada ocasión|Une sélection pour chaque occasion|A selection for every occasion
Organiza tus creaciones favoritas para cumpleaños, regalos y celebraciones.|Organisez vos créations préférées pour les anniversaires, cadeaux et fêtes.|Organize your favorite creations for birthdays, gifts and celebrations.
Mis listas|Mes listes|My lists
Nombre de la nueva lista|Nom de la nouvelle liste|New list name
Ej. Cumpleaños|Ex. Anniversaire|E.g. Birthday
Crear lista|Créer une liste|Create list
Tus listas se guardan solo en este navegador.|Vos listes sont enregistrées uniquement dans ce navigateur.|Your lists are saved only in this browser.
Tu próxima ocasión|Votre prochaine occasion|Your next occasion
Crea una lista para empezar a guardar tus productos.|Créez une liste pour commencer à enregistrer vos produits.|Create a list to start saving your products.
· Productos guardados|· Produits enregistrés|· Saved products
Añadir producto|Ajouter un produit|Add product
Copiar favoritos a esta lista|Copier les favoris dans cette liste|Copy favorites to this list
Esta lista todavía está vacía.|Cette liste est encore vide.|This list is still empty.
Administrar lista|Gérer la liste|Manage list
Cambiar nombre|Renommer|Rename
Guardar nombre|Enregistrer le nom|Save name
Eliminar lista|Supprimer la liste|Delete list
¿Eliminar esta lista? Tus favoritos no se borrarán.|Supprimer cette liste ? Vos favoris seront conservés.|Delete this list? Your favorites will be kept.
Sí, eliminar|Oui, supprimer|Yes, delete
Selecciona un producto|Sélectionnez un produit|Select a product
Ya existe una lista con ese nombre.|Une liste porte déjà ce nom.|A list with that name already exists.
Revisa el nombre o la lista seleccionada.|Vérifiez le nom ou la liste sélectionnée.|Check the name or selected list.
Puedes crear hasta 20 listas.|Vous pouvez créer jusqu’à 20 listes.|You can create up to 20 lists.
No se pudo guardar la lista en este navegador.|Impossible d’enregistrer la liste dans ce navigateur.|Could not save the list in this browser.
Esos productos ya están guardados o no hay favoritos para copiar.|Ces produits sont déjà enregistrés ou aucun favori n’est à copier.|Those products are already saved or there are no favorites to copy.
Producto quitado de la lista.|Produit retiré de la liste.|Product removed from list.
Lista creada.|Liste créée.|List created.
Nombre actualizado.|Nom mis à jour.|Name updated.
Producto guardado en la lista.|Produit enregistré dans la liste.|Product saved to list.
Favoritos copiados a la lista.|Favoris copiés dans la liste.|Favorites copied to list.
Lista eliminada.|Liste supprimée.|List deleted.
Activa JavaScript para utilizar tus listas.|Activez JavaScript pour utiliser vos listes.|Enable JavaScript to use your lists.
Revista Sucré|Magazine Sucré|Sucré Magazine
Entre harina, mantequilla y creatividad|Entre farine, beurre et créativité|Flour, butter and creativity
Descubre el oficio detrás de las creaciones, sus técnicas y el placer de compartirlas.|Découvrez le savoir-faire derrière les créations, leurs techniques et le plaisir de les partager.|Discover the craft behind our creations, their techniques and the pleasure of sharing them.
Leer artículo|Lire l’article|Read article
Cerrar artículo|Fermer l’article|Close article
El hojaldre se distingue por sus capas de masa y mantequilla. Al hornearlo, el vapor ayuda a separar esas capas, creando una textura ligera y quebradiza. Trabajar la masa sin que la mantequilla se derrita facilita que se conserve la estructura.|La pâte feuilletée se distingue par ses couches de pâte et de beurre. À la cuisson, la vapeur contribue à les séparer et crée une texture légère et friable. Travailler la pâte sans laisser fondre le beurre aide à préserver sa structure.|Puff pastry is distinguished by layers of dough and butter. During baking, steam helps separate them, creating a light, crisp texture. Handling the dough without letting the butter melt helps preserve its structure.
En un milhojas, el montaje cobra tanta importancia como la masa. La crema aporta suavidad y los frutos rojos pueden aportar un toque de acidez. Cuando se combinan, cada bocado permite apreciar las diferentes texturas.|Dans un millefeuille, le montage compte autant que la pâte. La crème apporte de la douceur et les fruits rouges peuvent offrir une pointe d’acidité. Ensemble, ils permettent d’apprécier les différentes textures à chaque bouchée.|In a mille-feuille, assembly matters as much as the pastry. Cream brings softness, and berries can add a touch of acidity. Together, they let each bite showcase the different textures.
Detalle de las capas de masa hojaldrada y crema|Détail des couches de pâte feuilletée et de crème|Close-up of puff pastry and cream layers
Técnicas|Techniques|Techniques
El secreto de las capas del milhojas|Le secret des couches du millefeuille|The secret of mille-feuille layers
Un contraste delicado entre hojaldre crujiente y crema suave. ¿Cómo se consigue?|Un contraste délicat entre pâte feuilletée croustillante et crème onctueuse. Comment l’obtenir ?|A delicate contrast between crisp puff pastry and smooth cream. How is it achieved?
Descubrir pasteles ↗|Découvrir les gâteaux ↗|Explore cakes ↗
La masa choux se prepara cocinando primero una mezcla de líquido, mantequilla y harina. Después se incorporan los huevos. Su humedad genera vapor durante el horneado, lo que ayuda a inflar la masa.|La pâte à choux se prépare en cuisant d’abord un mélange de liquide, de beurre et de farine, puis en incorporant les œufs. Son humidité produit de la vapeur à la cuisson, ce qui contribue à la faire gonfler.|Choux pastry starts with a cooked mixture of liquid, butter and flour, followed by eggs. Its moisture creates steam during baking, helping the pastry expand.
El éclair aprovecha ese interior hueco para albergar cremas de chocolate, vainilla o café. Su acabado puede ser brillante o llevar frutos secos: una misma técnica permite crear muchas versiones.|L’éclair utilise ce centre creux pour accueillir des crèmes au chocolat, à la vanille ou au café. Sa finition peut être brillante ou garnie de fruits secs : une même technique permet de nombreuses variations.|An éclair uses that hollow center to hold chocolate, vanilla or coffee cream. It can have a glossy finish or a nut topping: one technique allows many variations.
Éclairs de masa choux con crema|Éclairs en pâte à choux à la crème|Cream-filled choux pastry éclairs
La magia de la masa choux|La magie de la pâte à choux|The magic of choux pastry
Una masa que crece durante el horneado y deja espacio para deliciosos rellenos.|Une pâte qui gonfle à la cuisson et laisse de la place pour de délicieuses garnitures.|A pastry that puffs during baking, leaving room for delicious fillings.
Descubrir éclairs ↗|Découvrir les éclairs ↗|Explore éclairs ↗
En un croissant, la fermentación y el laminado trabajan juntos. La masa con levadura se combina con mantequilla mediante pliegues sucesivos. El reposo entre los pliegues ayuda a que la masa sea más fácil de estirar.|Dans un croissant, la fermentation et le feuilletage agissent ensemble. La pâte levée est associée au beurre par des plis successifs. Le repos entre les tours facilite l’étalage de la pâte.|In a croissant, fermentation and lamination work together. Yeasted dough is combined with butter through successive folds. Resting between folds makes the dough easier to roll out.
El resultado buscado es una corteza dorada y un interior con capas aireadas. La forma, el aroma de la mantequilla y la textura son parte del encanto de esta pieza.|Le résultat recherché est une croûte dorée et un intérieur aux couches aérées. La forme, l’arôme du beurre et la texture participent au charme de cette viennoiserie.|The desired result is a golden crust and an airy, layered interior. The shape, butter aroma and texture are all part of its charm.
Croissant dorado con capas visibles|Croissant doré aux couches visibles|Golden croissant with visible layers
Oficio|Savoir-faire|Craft
El trabajo detrás de un croissant|Le travail derrière un croissant|The craft behind a croissant
Tiempo, pliegues y paciencia: los detalles de una pieza de panadería.|Du temps, des plis et de la patience : les détails d’une viennoiserie.|Time, folds and patience: the details behind a bakery classic.
Descubrir la boulangerie ↗|Découvrir la boulangerie ↗|Explore the bakery ↗
Cada estación ofrece nuevas posibilidades creativas. Las frutas aportan aromas y contrastes distintos según su variedad y disponibilidad local. La repostería puede jugar con esos cambios sin perder su identidad.|Chaque saison offre de nouvelles possibilités créatives. Les fruits apportent des arômes et contrastes différents selon leur variété et leur disponibilité locale. La pâtisserie peut jouer avec ces changements sans perdre son identité.|Each season offers new creative possibilities. Fruits bring different aromas and contrasts depending on their variety and local availability. Pastry can embrace these changes without losing its identity.
Una edición especial puede partir de una combinación sencilla: un relleno de fruta, una crema de vainilla o un acabado de chocolate. Elegir una decoración que acompañe esos sabores permite dar personalidad a cada creación.|Une édition spéciale peut partir d’une association simple : une garniture de fruits, une crème à la vanille ou une finition au chocolat. Un décor qui accompagne ces saveurs donne du caractère à chaque création.|A special edition can start with a simple pairing: a fruit filling, vanilla cream or a chocolate finish. Choosing decoration that complements these flavors gives each creation its own character.
Frutas y postres de temporada|Fruits et desserts de saison|Seasonal fruits and desserts
Temporada|Saison|Season
La inspiración de las estaciones|L’inspiration des saisons|Seasonal inspiration
Colores, aromas y combinaciones para una carta que cambia con el año.|Des couleurs, des arômes et des associations pour une carte qui évolue au fil de l’année.|Colors, aromas and combinations for a menu that changes with the year.
Descubrir la temporada ↗|Découvrir la saison ↗|Explore seasonal creations ↗
Artículos de la revista|Articles du magazine|Magazine articles
Recetario Sucré|Recettes Sucré|Sucré Recipes
De nuestra maison a tu cocina|De notre maison à votre cuisine|From our maison to your kitchen
Tres ideas para descubrir la repostería francesa, desde los primeros pasos hasta las técnicas más elaboradas.|Trois idées pour découvrir la pâtisserie française, des premiers pas aux techniques plus élaborées.|Three ideas for exploring French-inspired baking, from first steps to more elaborate techniques.
Preparación|Préparation|Method
Ver receta|Voir la recette|View recipe
Cerrar receta|Fermer la recette|Close recipe
150 g de harina|150 g de farine|150 g flour
100 g de mantequilla blanda|100 g de beurre mou|100 g softened butter
50 g de azúcar|50 g de sucre|50 g sugar
½ cucharadita de vainilla|½ c. à café de vanille|½ tsp vanilla
1 pizca de sal|1 pincée de sel|1 pinch of salt
Mezcla la mantequilla, el azúcar, la vainilla y la sal.|Mélangez le beurre, le sucre, la vanille et le sel.|Mix the butter, sugar, vanilla and salt.
Incorpora la harina hasta formar una masa. No la amases en exceso.|Incorporez la farine jusqu’à former une pâte. Ne la pétrissez pas trop.|Mix in the flour until a dough forms. Do not overwork it.
Extiende la masa entre dos hojas de papel de horno hasta obtener unos 6 mm de grosor. Refrigera durante 20 minutos.|Étalez la pâte entre deux feuilles de papier cuisson sur environ 6 mm d’épaisseur. Réfrigérez 20 minutes.|Roll the dough between sheets of baking paper to about 6 mm thick. Chill for 20 minutes.
Corta las galletas y hornéalas a 170 °C durante 12–15 minutos, hasta que los bordes estén ligeramente dorados. Deja enfriar.|Découpez les biscuits et faites-les cuire à 170 °C pendant 12 à 15 minutes, jusqu’à ce que les bords soient légèrement dorés. Laissez refroidir.|Cut out cookies and bake at 170 °C for 12–15 minutes, until the edges are lightly golden. Let cool.
Galletas sablés doradas|Sablés dorés|Golden butter sablés
Fácil|Facile|Easy
Sablés de mantequilla|Sablés au beurre|Butter sablés
Galletas delicadas, con una textura quebradiza y un suave aroma a vainilla.|Des biscuits délicats, friables et légèrement parfumés à la vanille.|Delicate, crumbly cookies with a gentle vanilla aroma.
45 min aprox.|45 min env.|Approx. 45 min
12 galletas|12 biscuits|12 cookies
120 g de harina|120 g de farine|120 g flour
100 g de azúcar|100 g de sucre|100 g sugar
60 g de mantequilla blanda|60 g de beurre mou|60 g softened butter
1 huevo|1 œuf|1 egg
80 ml de leche|80 ml de lait|80 ml milk
5 g de polvo de hornear|5 g de levure chimique|5 g baking powder
1 cucharadita de vainilla|1 c. à café de vanille|1 tsp vanilla
3 cucharadas de mermelada de frambuesa|3 c. à soupe de confiture de framboises|3 tbsp raspberry jam
150 ml de crema para batir fría|150 ml de crème liquide entière froide|150 ml cold whipping cream
15 g de azúcar flor|15 g de sucre glace|15 g icing sugar
6 frambuesas|6 framboises|6 raspberries
Bate la mantequilla y el azúcar hasta obtener una mezcla cremosa. Añade el huevo y la vainilla.|Battez le beurre et le sucre jusqu’à obtenir une texture crémeuse. Ajoutez l’œuf et la vanille.|Beat the butter and sugar until creamy. Add the egg and vanilla.
Incorpora la harina con el polvo de hornear, alternando con la leche. Mezcla solo hasta que la masa sea uniforme.|Incorporez la farine et la levure en alternant avec le lait. Mélangez juste assez pour obtenir une pâte homogène.|Mix in the flour and baking powder, alternating with the milk. Mix only until smooth.
Reparte la masa en seis moldes con cápsulas de papel. Hornea a 180 °C durante 18–22 minutos o hasta que un palillo salga limpio. Deja enfriar por completo.|Répartissez la pâte dans six moules munis de caissettes. Faites cuire à 180 °C pendant 18 à 22 minutes, ou jusqu’à ce qu’un cure-dent ressorte propre. Laissez refroidir complètement.|Divide the batter among six paper-lined cups. Bake at 180 °C for 18–22 minutes or until a toothpick comes out clean. Cool completely.
Retira un poco del centro de cada cupcake y rellena con mermelada. Bate la crema fría con el azúcar flor hasta que mantenga su forma. Decora con la crema y las frambuesas. Conserva refrigerados.|Creusez légèrement chaque cupcake et garnissez de confiture. Fouettez la crème froide avec le sucre glace jusqu’à ce qu’elle se tienne. Décorez avec la crème et les framboises. Conservez au réfrigérateur.|Scoop out a little of each cupcake’s center and fill with jam. Whip the cold cream with icing sugar until it holds its shape. Decorate with cream and berries. Keep refrigerated.
Cupcakes de vainilla con frambuesas|Cupcakes à la vanille garnis de framboises|Vanilla cupcakes topped with raspberries
Intermedio|Intermédiaire|Intermediate
Cupcakes de vainilla y frambuesa|Cupcakes à la vanille et à la framboise|Vanilla and raspberry cupcakes
Una base esponjosa con un centro frutal y un acabado de crema.|Une base moelleuse avec un cœur fruité et une finition crémeuse.|A soft sponge with a fruity center and cream topping.
60 min aprox.|60 min env.|Approx. 60 min
6 cupcakes|6 cupcakes|6 cupcakes
125 ml de agua|125 ml d’eau|125 ml water
60 g de mantequilla|60 g de beurre|60 g butter
75 g de harina|75 g de farine|75 g flour
2 huevos medianos, batidos|2 œufs moyens, battus|2 medium eggs, beaten
200 ml de crema para batir fría|200 ml de crème liquide entière froide|200 ml cold whipping cream
20 g de azúcar flor|20 g de sucre glace|20 g icing sugar
80 g de chocolate semiamargo|80 g de chocolat noir|80 g semisweet chocolate
50 ml de crema para la cobertura|50 ml de crème pour le glaçage|50 ml cream for the glaze
En una olla, calienta el agua con la mantequilla y la sal hasta que hierva. Añade toda la harina de una vez y remueve a fuego bajo hasta que se forme una bola que se separe de la olla.|Dans une casserole, portez l’eau, le beurre et le sel à ébullition. Ajoutez toute la farine d’un coup et remuez à feu doux jusqu’à ce qu’une boule se détache de la casserole.|Bring water, butter and salt to a boil in a saucepan. Add all the flour at once and stir over low heat until the dough forms a ball and pulls away from the pan.
Retira del fuego y deja entibiar unos minutos. Añade el huevo batido poco a poco, mezclando hasta que la masa quede lisa y pueda mantener su forma. Puede que no necesites todo el huevo.|Retirez du feu et laissez tiédir quelques minutes. Ajoutez les œufs battus progressivement, en mélangeant jusqu’à obtenir une pâte lisse qui conserve sa forme. Vous n’aurez peut-être pas besoin de tous les œufs.|Remove from the heat and let cool slightly for a few minutes. Mix in the beaten egg gradually until the dough is smooth and holds its shape. You may not need all the egg.
Con una manga pastelera, forma ocho piezas alargadas sobre una bandeja con papel de horno. Hornea a 200 °C durante 15 minutos y luego a 180 °C durante 15–20 minutos más, hasta que estén doradas y firmes. No abras el horno durante el crecimiento de la masa. Deja enfriar.|À l’aide d’une poche à douille, formez huit bâtonnets sur une plaque recouverte de papier cuisson. Faites cuire à 200 °C pendant 15 minutes puis à 180 °C pendant 15 à 20 minutes supplémentaires, jusqu’à ce qu’ils soient dorés et fermes. N’ouvrez pas le four pendant que la pâte gonfle. Laissez refroidir.|Pipe eight long shapes onto a lined baking tray. Bake at 200 °C for 15 minutes, then at 180 °C for another 15–20 minutes until golden and firm. Do not open the oven while the pastry is rising. Let cool.
Para el relleno, bate la crema fría con el azúcar flor y rellena los éclairs fríos.|Pour la garniture, fouettez la crème froide avec le sucre glace et garnissez les éclairs refroidis.|For the filling, whip the cold cream with the icing sugar and fill the cooled éclairs.
Calienta los 50 ml de crema de la cobertura y viértelos sobre el chocolate troceado. Remueve hasta obtener una mezcla lisa. Cubre los éclairs y refrigera hasta servir.|Chauffez les 50 ml de crème du glaçage et versez-les sur le chocolat haché. Remuez jusqu’à obtenir un mélange lisse. Nappez les éclairs et réfrigérez jusqu’au service.|Heat the 50 ml of glaze cream and pour it over the chopped chocolate. Stir until smooth. Glaze the éclairs and refrigerate until serving.
Éclairs con cobertura de chocolate|Éclairs nappés de chocolat|Chocolate-glazed éclairs
Avanzado|Avancé|Advanced
Éclairs de chocolate|Éclairs au chocolat|Chocolate éclairs
Masa choux, relleno de crema y una cobertura de chocolate brillante.|Une pâte à choux, une garniture crémeuse et un glaçage au chocolat.|Choux pastry, a creamy filling and a chocolate glaze.
90 min aprox.|90 min env.|Approx. 90 min
8 éclairs|8 éclairs|8 éclairs
Todas las recetas|Toutes les recettes|All recipes
Filtrar por dificultad|Filtrer par difficulté|Filter by difficulty
Recetas de Sucré Cherry|Recettes de Sucré Cherry|Sucré Cherry recipes
Recetas orientativas. Los tiempos pueden variar según el horno.|Recettes indicatives. Les temps peuvent varier selon le four.|Recipes are a guide. Baking times may vary by oven.
Mostrando todas las recetas.|Toutes les recettes sont affichées.|Showing all recipes.
Mostrando recetas de nivel fácil.|Affichage des recettes faciles.|Showing easy recipes.
Mostrando recetas de nivel intermedio.|Affichage des recettes intermédiaires.|Showing intermediate recipes.
Mostrando recetas de nivel avanzado.|Affichage des recettes avancées.|Showing advanced recipes.
Nuestra filosofía|Notre philosophie|Our philosophy
La dulzura también está en la forma de hacer las cosas.|La douceur réside aussi dans notre manière de faire les choses.|Sweetness is also in the way things are made.
Sucré Cherry imagina una pastelería donde la tradición francesa y la creatividad se encuentran. No se trata solo de ofrecer postres, sino de pensar cómo se preparan, cómo se comparten y cómo se aprovechan.|Sucré Cherry imagine une pâtisserie où la tradition française rencontre la créativité. Il ne s’agit pas seulement de proposer des desserts, mais aussi de penser à leur préparation, à leur partage et à leur valorisation.|Sucré Cherry imagines a pastry shop where French tradition meets creativity. It is not just about offering desserts, but about how they are made, shared and put to good use.
La curiosidad artesanal|La curiosité artisanale|A curious approach to craft
Valorar las técnicas y comprender los ingredientes permite crear con intención. El recetario acerca ese oficio a quienes desean descubrirlo.|Valoriser les techniques et comprendre les ingrédients permet de créer avec intention. Le recueil de recettes rend ce savoir-faire accessible aux curieux.|Valuing techniques and understanding ingredients allows us to create with intention. The recipe collection opens up that craft to curious learners.
Explorar el recetario ↗|Découvrir les recettes ↗|Explore recipes ↗
Cada ocasión tiene su detalle|Chaque occasion a son détail|A detail for every occasion
Una celebración puede ser tan sencilla como compartir una tarta. La idea de personalizar una creación permite elegir los sabores y acabados según el momento.|Une fête peut être aussi simple que le partage d’une tarte. L’idée de personnaliser une création permet de choisir les saveurs et les finitions selon l’occasion.|A celebration can be as simple as sharing a cake. Personalizing a creation allows flavors and finishes to suit the occasion.
Personalizar una creación ↗|Personnaliser une création ↗|Customize a creation ↗
Una segunda oportunidad|Une seconde chance|A second chance
Las cajas sorpresa representan una idea para reducir el desperdicio: aprovechar los excedentes que siguen en buen estado, sin incluir productos caducados. Su contenido depende de lo que esté disponible.|Les boîtes surprise représentent une idée pour réduire le gaspillage : valoriser les invendus encore en bon état, sans inclure de produits périmés. Leur contenu dépend des disponibilités.|Surprise boxes represent an idea for reducing waste: making use of surplus items still in good condition, without including expired products. Contents depend on availability.
Descubrir las cajas sorpresa ↗|Découvrir les boîtes surprise ↗|Explore surprise boxes ↗
Mesa de trabajo de repostería con ingredientes|Plan de travail de pâtisserie avec des ingrédients|Pastry worktop with ingredients
Lo que guía nuestras creaciones|Ce qui guide nos créations|What guides our creations
Sucré Cherry es un proyecto de demostración. Estos principios describen una propuesta de marca, no prácticas comerciales verificadas.|Sucré Cherry est un projet de démonstration. Ces principes décrivent un concept de marque, et non des pratiques commerciales vérifiées.|Sucré Cherry is a demonstration project. These principles describe a brand concept, not verified business practices.
Ruta de navegación|Fil d’Ariane|Breadcrumb
Tamaño del texto|Taille du texte|Text size
Aumenta el tamaño de las letras de la página.|Agrandissez le texte de la page.|Increase the size of text on the page.
Normal (100%)|Normal (100 %)|Normal (100%)
Grande (115%)|Grand (115 %)|Large (115%)
Muy grande (130%)|Très grand (130 %)|Extra large (130%)
Contraste alto|Contraste élevé|High contrast
Hace más visibles los textos, bordes y controles.|Rend le texte, les bordures et les contrôles plus visibles.|Makes text, borders and controls more visible.
Resaltar enlaces|Mettre les liens en évidence|Highlight links
Subraya los enlaces de texto para distinguirlos mejor.|Souligne les liens textuels pour mieux les distinguer.|Underline textual links to make them easier to identify.
Idioma|Langue|Language
El arte detrás de cada creación.|L’art derrière chaque création.|The art behind every creation.
Descubre el cuidado y la dedicación que acompañan cada etapa de nuestras creaciones.|Découvrez le soin et la passion qui accompagnent chaque étape de nos créations.|Discover the care and dedication behind every stage of our creations.
Nuestro proceso|Notre processus|Our process
Selección de ingredientes|Sélection des ingrédients|Ingredient selection
Seleccionamos cuidadosamente los ingredientes que dan vida a nuestras recetas.|Nous sélectionnons soigneusement les ingrédients de nos recettes.|We carefully select the ingredients for our recipes.
Preparación artesanal|Préparation artisanale|Handcrafted preparation
Trabajamos cada mezcla respetando sus texturas, proporciones y tiempos de reposo.|Nous respectons les textures, les proportions et les temps de repos de chaque préparation.|We respect the textures, proportions and resting times of each mixture.
Horneado|Cuisson|Baking
Cuidamos la temperatura y los tiempos para conseguir el resultado deseado.|Nous veillons à la température et aux temps de cuisson.|We carefully manage temperature and baking times.
Añadimos los detalles que hacen especial a cada creación.|Nous ajoutons les détails qui rendent chaque création unique.|We add the details that make each creation special.
Preparamos cada pedido para convertirlo en una experiencia memorable.|Nous préparons chaque commande pour en faire une expérience mémorable.|We prepare each order to make it a memorable experience.
Vitrina|Vitrine|Featured
Creaciones destacadas|Créations à la une|Featured creations
Vitrina de inicio|Vitrine d’accueil|Homepage showcase
Elige hasta seis creaciones para destacar en la portada. Las agotadas o fuera de temporada se ocultan automáticamente.|Choisissez jusqu’à six créations à mettre en avant. Celles épuisées ou hors saison sont automatiquement masquées.|Choose up to six creations to feature. Sold-out or out-of-season items are hidden automatically.
Ver portada ↗|Voir l’accueil ↗|View homepage ↗
Añadir un producto|Ajouter un produit|Add a product
Añadir a la vitrina|Ajouter à la vitrine|Add to showcase
Restaurar selección inicial|Restaurer la sélection initiale|Restore default selection
Vista previa de la portada|Aperçu de l’accueil|Homepage preview
La vitrina no se mostrará mientras no haya productos disponibles.|La vitrine reste masquée tant qu’aucun produit n’est disponible.|The showcase stays hidden while no products are available.
Visible en la portada|Visible sur l’accueil|Visible on homepage
Vitrina actualizada.|Vitrine mise à jour.|Showcase updated.
Historial|Historique|History
Historial de cambios|Historique des modifications|Change history
Últimos 300 cambios de precios, disponibilidad y fechas de temporada. Solo se registran cambios a partir de esta actualización.|Les 300 dernières modifications de prix, de disponibilité et de dates saisonnières. Seules les modifications effectuées depuis cette mise à jour sont enregistrées.|Last 300 changes to prices, availability and seasonal dates. Only changes made from this update onward are recorded.
Ver movimientos de inventario ↗|Voir les mouvements de stock ↗|View inventory movements ↗
Campo modificado|Champ modifié|Changed field
Todos los campos|Tous les champs|All fields
Origen|Origine|Source
Todos los cambios|Toutes les modifications|All changes
Edición manual|Modification manuelle|Manual edit
Restauración del catálogo|Restauration du catalogue|Catalog reset
Buscar cambios|Rechercher les modifications|Search changes
Ver más cambios|Voir plus de modifications|Show more changes
Precio original del catálogo|Prix original du catalogue|Original catalog price
Sin fecha|Sans date|No date
No hay cambios con estos filtros.|Aucune modification avec ces filtres.|No changes match these filters.
Todavía no hay cambios registrados.|Aucune modification enregistrée pour le moment.|No changes recorded yet.
Exportar cambios CSV|Exporter les modifications CSV|Export changes CSV
Cambios administrativos|Modifications administratives|Admin changes
Consultas sobre productos|Questions sur les produits|Product enquiries
Pedidos personalizados|Commandes personnalisées|Custom orders
Sugerencias para la página|Suggestions pour le site|Website suggestions
Reportar un error|Signaler une erreur|Report a bug
Opiniones sobre la pastelería|Avis sur la pâtisserie|Bakery feedback
Problemas con un pedido|Problèmes de commande|Order issues
Revisada|Examinée|Reviewed
Planificada|Planifiée|Planned
Resuelta / implementada|Résolue / mise en œuvre|Resolved / implemented
Motivo de tu mensaje|Motif de votre message|Reason for your message
Enviar de forma anónima|Envoyer anonymement|Send anonymously
Alias de demostración (opcional)|Pseudonyme de démonstration (facultatif)|Demo nickname (optional)
Ej. Amante de los éclairs|Ex. Amateur d’éclairs|E.g. Éclair lover
¿Qué mejorarías de nuestra página? *|Que voudriez-vous améliorer sur notre site ? *|What would you improve on our website? *
¿Qué funcionalidad o producto añadirías? (opcional)|Quelle fonctionnalité ou quel produit ajouteriez-vous ? (facultatif)|What feature or product would you add? (optional)
¿Qué tan fácil fue navegar? (opcional)|La navigation était-elle facile ? (facultatif)|How easy was it to navigate? (optional)
Sin respuesta|Sans réponse|No answer
1 · Muy difícil|1 · Très difficile|1 · Very difficult
2 · Difícil|2 · Difficile|2 · Difficult
3 · Normal|3 · Moyenne|3 · Average
4 · Fácil|4 · Facile|4 · Easy
5 · Muy fácil|5 · Très facile|5 · Very easy
Cuéntanos cómo mejorar Sucré Cherry…|Dites-nous comment améliorer Sucré Cherry…|Tell us how to improve Sucré Cherry…
Escribe tu mensaje…|Écrivez votre message…|Write your message…
Demostración: el mensaje se guarda solo en este navegador. Usa datos ficticios; no incluyas nombres reales, correos, direcciones ni detalles personales.|Démonstration : le message reste dans ce navigateur. Utilisez des données fictives, sans noms réels, adresses e-mail ni renseignements personnels.|Demo: messages are stored only in this browser. Use fictional data, not real names, emails, addresses or personal details.
Enviar mensaje ↗|Envoyer le message ↗|Send message ↗
* Campo obligatorio. No se enviarán correos ni se realizarán pedidos.|* Champ obligatoire. Aucun e-mail ni commande ne sera envoyé.|* Required field. No emails or orders will be sent.
¡Gracias! Tu mensaje de demostración quedó guardado en la bandeja local.|Merci ! Votre message de démonstration a été enregistré localement.|Thank you! Your demo message was saved to the local inbox.
Escribe un mensaje antes de enviarlo.|Écrivez un message avant de l’envoyer.|Write a message before sending it.
La bandeja está llena. Elimina mensajes de prueba desde Administración.|La boîte est pleine. Supprimez des messages de test dans l’administration.|The inbox is full. Delete demo messages in Administration.
Revisa los campos y sus límites.|Vérifiez les champs et leurs limites.|Check the fields and their limits.
No se pudo guardar el mensaje en este navegador.|Impossible d’enregistrer le message dans ce navigateur.|Could not save the message in this browser.
Bandeja de contacto|Boîte de contact|Contact inbox
Revisa las sugerencias y consultas simuladas guardadas en este navegador.|Consultez les suggestions et demandes simulées enregistrées dans ce navigateur.|Review simulated suggestions and enquiries saved in this browser.
Abrir Contacto ↗|Ouvrir Contact ↗|Open Contact ↗
Mensajes|Messages|Messages
Pendientes|En attente|Pending
Sugerencias|Suggestions|Suggestions
Motivo|Motif|Reason
Todos los motivos|Tous les motifs|All reasons
Todos los estados|Tous les statuts|All statuses
Buscar mensajes|Rechercher des messages|Search messages
Buscar por texto…|Rechercher par texte…|Search by text…
Anónimo|Anonyme|Anonymous
Funcionalidad o producto sugerido|Fonctionnalité ou produit suggéré|Suggested feature or product
Facilidad de navegación|Facilité de navigation|Ease of navigation
Estado del mensaje|Statut du message|Message status
Eliminar definitivamente|Supprimer définitivement|Delete permanently
¿Eliminar este mensaje de demostración?|Supprimer ce message de démonstration ?|Delete this demo message?
Estado actualizado.|Statut mis à jour.|Status updated.
No se pudo actualizar el estado.|Impossible de mettre à jour le statut.|Could not update the status.
Mensaje eliminado.|Message supprimé.|Message deleted.
No se pudo eliminar el mensaje.|Impossible de supprimer le message.|Could not delete the message.
No se pudo leer la bandeja local.|Impossible de lire la boîte locale.|Could not read the local inbox.
No hay mensajes con estos filtros.|Aucun message avec ces filtres.|No messages match these filters.
Todavía no hay mensajes en la bandeja.|La boîte ne contient encore aucun message.|There are no messages in the inbox yet.
Ver más mensajes|Voir plus de messages|Show more messages
Hasta 100 mensajes locales. Puedes eliminarlos individualmente. No se incluyen en las copias de configuración y no se envían a ningún servidor.|Jusqu’à 100 messages locaux. Vous pouvez les supprimer individuellement. Ils ne sont ni inclus dans les sauvegardes de configuration ni envoyés à un serveur.|Up to 100 local messages. You can delete them individually. They are not included in configuration backups or sent to a server.
El historial se guarda en este navegador y se incluye en las copias de configuración. No es un registro de auditoría de seguridad ni registra ventas.|L’historique est enregistré dans ce navigateur et inclus dans les sauvegardes de configuration. Il ne constitue pas un journal d’audit de sécurité et ne consigne pas les ventes.|History is saved in this browser and included in configuration backups. It is not a security audit log and does not record sales.
`.trim().split('\n').map(fila => {
        const [es, fr, en] = fila.split('|');
        return [es, { es, fr, en }];
    }));

    // Variantes con cantidades y nombres: no se alteran los valores numéricos.
    function traducir(texto, destino) {
        if (destino === 'es') return texto;
        const limpio = texto.trim().replace(/\s+/g, ' ');
        let resultado = diccionario.get(limpio)?.[destino];
        const frances = destino === 'fr';
        if (!resultado) {
            let m;
            if ((m = /^\+(\d+) puntos Club Sucré$/.exec(limpio))) {
                resultado = '+' + m[1] + (frances ? ' points Club Sucré' : ' Club Sucré points');
            } else if ((m = /^(\d+) personas?$/.exec(limpio))) {
                resultado = m[1] + (frances ? (m[1]==='1'?' personne':' personnes') : (m[1]==='1'?' guest':' guests'));
            } else if ((m = /^Mesa (\d+)$/.exec(limpio))) {
                resultado = 'Table ' + m[1];
            } else if ((m = /^(\d+)% aprox\. DTO\.$/.exec(limpio))) {
                resultado = frances ? 'ENV. ' + m[1] + ' % DE REMISE' : 'APPROX. ' + m[1] + '% OFF';
            } else if ((m = /^Precio por bandeja de (\d+) unidades\.$/.exec(limpio))) {
                resultado = frances ? 'Prix pour un plateau de ' + m[1] + ' unités.' : 'Price per tray of ' + m[1] + ' items.';
            } else if ((m = /^Por bandeja de (\d+) · (.+) c\/u$/.exec(limpio))) {
                resultado = frances ? 'Plateau de ' + m[1] + ' · ' + m[2] + ' / unité' : 'Tray of ' + m[1] + ' · ' + m[2] + ' each';
            } else if ((m = /^CRÉATION (\d+)$/.exec(limpio))) {
                resultado = (frances ? 'CRÉATION ' : 'CREATION ') + m[1];
            } else if ((m = /^NOËL (\d+)$/.exec(limpio))) {
                resultado = (frances ? 'NOËL ' : 'CHRISTMAS ') + m[1];
            } else if ((m = /^Océano Atlántico(?: Norte)?\b(.*)$/i.exec(limpio)) && /^(?:[.,]?\s*(?:entre (?:los )?Estados Unidos y España[.]?)?)$/.test(m[1])) {
                const norte = /Atlántico Norte/i.test(limpio);
                resultado = (frances ? (norte ? 'Atlantique Nord' : 'Océan Atlantique') : (norte ? 'North Atlantic Ocean' : 'Atlantic Ocean'))
                    + (/entre/i.test(m[1]) ? (frances ? ', entre les États-Unis et l’Espagne' : ', between the United States and Spain') : '')
                    + (limpio.endsWith('.') ? '.' : '');
            } else if ((m = /^(\d+) de (\d+) productos$/.exec(limpio))) {
                resultado = frances ? `${m[1]} produit(s) sur ${m[2]}` : `${m[1]} of ${m[2]} products`;
            } else if ((m = /^(\d+) unidad(?:es)? añadidas? al carrito\.$/.exec(limpio))) {
                resultado = frances ? `${m[1]} unité(s) ajoutée(s) au panier.` : `${m[1]} item${m[1] === '1' ? '' : 's'} added to cart.`;
            } else if ((m = /^(\d+) (unidad(?:es)?|bandejas?|cajas?)(.*)$/.exec(limpio))) {
                const n = Number(m[1]);
                const unidad = m[2].startsWith('unidad') ? (frances ? 'unité' : 'item')
                    : m[2].startsWith('bandeja') ? (frances ? 'plateau' : 'tray') : (frances ? 'coffret' : 'box');
                const plural = n === 1 ? unidad : unidad + (unidad === 'plateau' ? 'x' : unidad === 'box' ? 'es' : 's');
                let resto = m[3];
                resto = resto.replace(' por bandeja', frances ? ' par plateau' : ' per tray')
                    .replace(/\/bandeja/g, frances ? '/plateau' : '/tray');
                resto = resto.replace(/(\d+) unidades?/g, (_, num) => num + (frances ? (num === '1' ? ' unité' : ' unités') : (num === '1' ? ' item' : ' items')));
                resultado = m[1] + ' ' + plural + resto;
            } else if ((m = /^(\d+) productos? encontrados?([.…])$/.exec(limpio))) {
                resultado = frances ? `${m[1]} résultat(s)${m[2]}` : `${m[1]} product${m[1] === '1' ? '' : 's'} found${m[2]}`;
            } else if ((m = /^(Bandeja|Bandejas) · (\d+) unidades?$/.exec(limpio))) {
                resultado = diccionario.get(m[1])[destino] + ' · ' + traducir(m[2] + ' unidades', destino);
            } else if ((m = /^Carrito: (.+)$/.exec(limpio))) {
                resultado = diccionario.get('Carrito')[destino] + ': ' + traducir(m[1], destino);
            } else if ((m = /^✓ Añadido: (.+)\. (\d+) unidades? en tu carrito\.$/.exec(limpio))) {
                resultado = frances ? `✓ Ajouté : ${diccionario.get(m[1])?.[destino] || m[1]}. ${traducir(m[2] + ' unidades', destino)} dans votre panier.`
                    : `✓ Added: ${diccionario.get(m[1])?.[destino] || m[1]}. ${traducir(m[2] + ' unidades', destino)} in your cart.`;
            } else if ((m = /^(Ver detalles de |Guardar en favoritos: |Quitar de favoritos: |Añadir )(.+)$/.exec(limpio))) {
                const prefijos = {
                    'Ver detalles de ': ['Voir les détails de ', 'View details for '],
                    'Guardar en favoritos: ': ['Ajouter aux favoris : ', 'Save to favourites: '],
                    'Quitar de favoritos: ': ['Retirer des favoris : ', 'Remove from favourites: '],
                    'Añadir ': ['Ajouter ', 'Add ']
                };
                resultado = prefijos[m[1]][frances ? 0 : 1] + (diccionario.get(m[2])?.[destino] || m[2]);
            } else if ((m = /^(.+) · (\d+ (?:bandejas?|unidades?|cajas?)(?:.*))$/.exec(limpio)) && diccionario.has(m[1])) {
                resultado = traducir(m[1], destino) + ' · ' + traducir(m[2], destino);
            } else if ((m = /^(.+) \| Sucré Cherry$/.exec(limpio))) {
                resultado = traducir(m[1], destino) + ' | Sucré Cherry';
            }
        }
        // Conservar espacios alrededor de textos en enlaces con iconos.
        return resultado ? texto.replace(/\S[\s\S]*\S|\S/, () => resultado) : texto;
    }

    // Se traducen los nombres visibles, no los datos guardados en el carrito.
    // Se mantiene el texto original para recomendaciones y fichas.
    const excluir = [
        'script', 'style', 'code', 'pre', '[contenteditable]',
        '.language-picker', '.calendar-dynamic', '.notification-center', '.admin-analytics', '#profile-greeting', '.profile-identity h2',
        '.account-dropdown .account-greeting', 'option:not([value])', '[data-list-custom]', '[data-announcement-custom]', '[data-contact-custom]'
    ].join(',');
    const nombresCatalogo = '.product h3, #detail-title, .detail-related-grid strong, .cart-item-info h4, .checkout-item h3, .search-result strong, .profile-favorite-name, .profile-favorite-row strong, .recent-info strong, .receipt-table tbody th, .special-info h3, .compare-card-info h2, .shared-favorite h3, .share-choice-name, .gallery-name, #gallery-title';
    const nombresTraducibles = new Set([
        ...Object.values(products), 'Vainilla', 'Chocolate', 'Frambuesa', 'Limón y merengue',
        'Cookies & Cream', 'Red Velvet', 'Café', 'Pistacho', 'Caramelo salado', 'Avellanas'
    ]);
    const originales = new WeakMap();
    const atributos = new WeakMap();
    const attrs = ['aria-label', 'title', 'placeholder', 'alt'];
    function textoNodo(nodo) {
        if (!nodo.parentElement || nodo.parentElement.closest(excluir + ',textarea')) return;
        const anterior = originales.get(nodo);
        const fuente = anterior && nodo.nodeValue === anterior.salida ? anterior.fuente : nodo.nodeValue;
        // Solo traducir nombres de catálogo conocidos en las zonas de productos.
        if (nodo.parentElement.closest(nombresCatalogo) && !nombresTraducibles.has(fuente.trim())) return;
        const campo = nodo.parentElement.closest('.product h3, .product-info p:not(.price)');
        if (campo && campo.childNodes.length === 1) campo.dataset.sucreOriginalTexto = fuente;
        const salida = traducir(fuente, idioma);
        if (salida !== nodo.nodeValue) nodo.nodeValue = salida;
        originales.set(nodo, { fuente, salida });
    }
    function traducirAtributos(el) {
        if (el.closest(excluir)) return;
        const guardados = atributos.get(el) || {};
        for (const atributo of attrs) {
            const actual = el.getAttribute(atributo);
            if (actual === null) continue;
            const anterior = guardados[atributo];
            const fuente = anterior && actual === anterior.salida ? anterior.fuente : actual;
            const salida = traducir(fuente, idioma);
            if (salida !== actual) el.setAttribute(atributo, salida);
            guardados[atributo] = { fuente, salida };
        }
        atributos.set(el, guardados);
    }
    function recorrer(raiz) {
        if (raiz.nodeType === Node.TEXT_NODE) { textoNodo(raiz); return; }
        if (raiz.nodeType !== Node.ELEMENT_NODE || raiz.closest(excluir)) return;
        traducirAtributos(raiz);
        const caminante = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
        let nodo;
        while ((nodo = caminante.nextNode())) {
            if (nodo.nodeType === Node.TEXT_NODE) textoNodo(nodo);
            else traducirAtributos(nodo);
        }
    }
    const opciones = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attrs };
    const observador = new MutationObserver(cambios => {
        // Traducir solo regiones nuevas o actualizadas; evitar bucles de mutación.
        observador.disconnect();
        for (const cambio of cambios) {
            if (cambio.type === 'childList') cambio.addedNodes.forEach(recorrer);
            else if (cambio.type === 'characterData') textoNodo(cambio.target);
            else traducirAtributos(cambio.target);
        }
        observador.observe(document.documentElement, opciones);
    });

    // Dos accesos al selector: menú de cuenta y pie, sin ensanchar la navegación.
    const selectores = [];
    function crearSelector(destino, antes = null) {
        if (!destino) return;
        const grupo = document.createElement('label');
        grupo.className = 'language-picker';
        const nombre = document.createElement('span');
        const selector = document.createElement('select');
        selector.innerHTML = '<option value="es" lang="es">Español</option><option value="fr" lang="fr">Français</option><option value="en" lang="en">English</option>';
        selector.addEventListener('change', () => {
            idioma = idiomas.includes(selector.value) ? selector.value : 'es';
            try { localStorage.setItem(clave, idioma); } catch {}
            aplicar();
        });
        grupo.append(nombre, selector);
        destino.insertBefore(grupo, antes);
        selectores.push({ nombre, selector });
    }
    let consultaSugerida = message && (pastelConsulta || productoSeleccionado) ? message.value : null;
    function aplicar() {
        observador.disconnect();
        document.documentElement.lang = idioma;
        if (consultaSugerida !== null && message.value === consultaSugerida) {
            if (pastelConsulta) consultaSugerida = sucrePastel.consulta(pastelConsulta, idioma);
            else {
                const producto = traducir(productoSeleccionado, idioma);
                consultaSugerida = idioma === 'fr' ? 'J’aimerais me renseigner sur ' + producto + '.'
                    : idioma === 'en' ? 'I would like to enquire about ' + producto + '.'
                    : 'Me gustaría consultar por ' + productoSeleccionado + '.';
            }
            message.value = consultaSugerida;
        }
        recorrer(document.documentElement);
        for (const { nombre, selector } of selectores) {
            nombre.textContent = diccionario.get('Idioma')[idioma];
            selector.value = idioma;
        }
        observador.observe(document.documentElement, opciones);
    }
    const cuenta = document.querySelector('.account-dropdown');
    crearSelector(cuenta, cuenta?.querySelector('a, button') || null);
    crearSelector(document.querySelector('.footer-bottom') || document.querySelector('footer'));
    document.addEventListener('sucre-estadisticas-nombres',()=>{
        document.querySelectorAll('.admin-analytics [data-analytics-product]').forEach(el=>{
            const nombre=products[el.dataset.analyticsProduct];
            if(nombre)el.textContent=traducir(nombre,idioma);
        });
    });
    aplicar();
})();

/* ==================================================
   RETIRAR LA ANTIGUA PWA
   Desactiva únicamente el service worker anterior de Sucré Cherry.
   No borra cuentas, historial, favoritos ni carrito (localStorage).
   ================================================== */
(() => {
    if (!window.isSecureContext || !('serviceWorker' in navigator)) return;
    const base = new URL('.', document.currentScript?.src || location.href);
    const anterior = new URL('sw.js', base).href;
    const prefijo = 'sucre-cherry-pwa:' + base.pathname + ':';
    (async () => {
        const registros = await navigator.serviceWorker.getRegistrations();
        for (const registro of registros) {
            if (registro.scope !== base.href) continue;
            const workers = [registro.active, registro.waiting, registro.installing].filter(Boolean);
            if (workers.length && workers.every(worker => worker.scriptURL === anterior)) {
                await registro.unregister();
            }
        }
        if ('caches' in window) {
            const nombres = await caches.keys();
            await Promise.all(nombres.filter(nombre => nombre.startsWith(prefijo))
                .map(nombre => caches.delete(nombre)));
        }
    })().catch(error => console.warn('No se pudo retirar la caché anterior de Sucré Cherry:', error.message));
})();

/* ==================================================
   GALERÍA DE CREACIONES
   Lee las imágenes reales de los HTML del catálogo.
   No cambia sus URL ni copia imágenes a otra carpeta.
   ================================================== */
(() => {
    const enlace = document.createElement('a');
    enlace.href = 'galeria.html';
    enlace.textContent = 'Galería';
    const grupo = [...document.querySelectorAll('.footer-grid > div')]
        .find(el => el.querySelector('a[href="index.html#fundadores"]'));
    if (grupo && !grupo.querySelector('a[href="galeria.html"]')) grupo.append(enlace);

    const pagina = location.pathname.split('/').pop() || 'index.html';
    const coleccion = document.querySelector('#coleccion');
    if (pagina === 'index.html' && coleccion && !coleccion.querySelector('a[href="galeria.html"]')) {
        const acceso = document.createElement('div');
        acceso.className = 'gallery-home-link';
        const boton = document.createElement('a');
        boton.className = 'login-button';
        boton.href = 'galeria.html';
        boton.textContent = 'Ver galería ↗';
        acceso.append(boton);
        coleccion.append(acceso);
    }

    const main = document.querySelector('#galeria.gallery-main');
    if (!main) return;
    const base = new URL('.', location.href);
    const categorias = Object.entries(sucreComparador.categorias);
    const filtros = main.querySelector('.gallery-filters');
    const lista = main.querySelector('.gallery-grid');
    const mensaje = main.querySelector('.gallery-status');
    const vacio = main.querySelector('.gallery-empty');
    const visor = main.querySelector('.gallery-dialog');
    const foto = visor.querySelector('img');
    const anterior = visor.querySelector('.gallery-prev');
    const siguiente = visor.querySelector('.gallery-next');
    const cerrar = visor.querySelector('.gallery-close');
    let fotos = [];
    let filtro = 'todas';
    let actual = null;
    let origen = null;
    let cargando = true;
    let fallo = false;

    // Solo se aceptan fotografías locales de la carpeta img.
    function rutaFoto(src, pagina) {
        if (!src) return '';
        try {
            const u = new URL(src, pagina);
            const carpeta = new URL('img/', base);
            return u.origin === base.origin && u.pathname.startsWith(carpeta.pathname) &&
                !u.search && !u.hash && /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(u.pathname) ? u.href : '';
        } catch { return ''; }
    }

    async function cargar([cat, nombre]) {
        const ruta = new URL(cat + '.html', base);
        const html = await sucreCarga.texto(ruta);
        // Un template mantiene el HTML aislado: las etiquetas y scripts no se ejecutan.
        const plantilla = document.createElement('template');
        plantilla.innerHTML = html;
        return [...plantilla.content.querySelectorAll('.product-grid .product')].flatMap((tarjeta, indice) => {
            const img = tarjeta.querySelector('.product-visual img[src]');
            const titulo = tarjeta.querySelector('.product-info h3')?.textContent.trim();
            const src = rutaFoto(img?.getAttribute('src'), ruta);
            if (!src || !titulo) return [];
            let id = cat + '-' + (indice + 1);
            const consulta = tarjeta.querySelector('a[href*="producto="]')?.getAttribute('href');
            if (consulta) {
                try {
                    const valor = new URL(consulta, ruta).searchParams.get('producto');
                    if (valor && valor.startsWith(cat + '-') && /^[a-z0-9-]+$/.test(valor)) id = valor;
                } catch {}
            }
            return [{cat, categoria:nombre, titulo, src, id, rota:false, card:null, boton:null}];
        });
    }

    function visibles() { return fotos.filter(p => !p.rota && (filtro === 'todas' || p.cat === filtro)); }
    function actualizar() {
        for (const p of fotos) if (p.card) p.card.hidden = p.rota || (filtro !== 'todas' && p.cat !== filtro);
        filtros.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === filtro)));
        vacio.hidden = cargando || visibles().length > 0;
        sucreCarga.marcar(mensaje,cargando,lista);
        if (cargando) mensaje.textContent = 'Cargando fotografías…';
        else mensaje.textContent = fallo ? 'No se pudieron consultar todas las colecciones. Inténtalo de nuevo con conexión.' : '';
    }

    function ver(p) {
        if (!p || p.rota) return;
        actual = p;
        foto.src = p.src;
        foto.alt = p.titulo;
        visor.querySelector('#gallery-title').textContent = p.titulo;
        visor.querySelector('.gallery-category').textContent = p.categoria;
        visor.querySelector('.gallery-product-link').href = sucreComparador.enlace(p.id);
        const disponibles = visibles();
        visor.querySelector('.gallery-position').textContent = (disponibles.indexOf(p) + 1) + ' / ' + disponibles.length;
        anterior.disabled = siguiente.disabled = disponibles.length < 2;
    }
    function mover(delta) {
        const disponibles = visibles();
        if (!disponibles.length) { visor.close(); return; }
        const indice = disponibles.indexOf(actual);
        ver(disponibles[(indice + delta + disponibles.length) % disponibles.length]);
    }
    function abrir(p) {
        origen = p.boton;
        ver(p);
        if (!visor.open) visor.showModal();
        cerrar.focus();
    }

    function crearTarjeta(p) {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'gallery-card';
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'gallery-thumb';
        boton.setAttribute('aria-label', 'Ampliar fotografía');
        const imagen = document.createElement('img');
        imagen.alt = p.titulo;
        imagen.loading = 'lazy';
        imagen.decoding = 'async';
        imagen.addEventListener('error', () => {
            p.rota = true;
            actualizar();
            if (actual === p && visor.open) {
                if (visibles().length) ver(visibles()[0]); else visor.close();
            }
        }, {once:true});
        const ampliar = document.createElement('span');
        ampliar.className = 'gallery-zoom';
        ampliar.textContent = '+';
        ampliar.setAttribute('aria-hidden','true');
        boton.append(imagen, ampliar);
        boton.addEventListener('click', () => abrir(p));
        const pie = document.createElement('div');
        const cat = document.createElement('small');
        cat.className = 'eyebrow';
        cat.textContent = p.categoria;
        const titulo = document.createElement('h2');
        titulo.className = 'gallery-name';
        // Vincular el nombre visible para describir el botón a lectores de pantalla.
        titulo.id = 'gallery-name-' + p.id;
        titulo.textContent = p.titulo;
        boton.setAttribute('aria-describedby',titulo.id);
        pie.append(cat,titulo);
        tarjeta.append(boton,pie);
        p.card = tarjeta;
        p.boton = boton;
        imagen.src = p.src;
        return tarjeta;
    }

    for (const [cat,nombre] of [['todas','Todas'], ...categorias]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'login-button';
        b.dataset.cat = cat;
        b.textContent = nombre;
        b.addEventListener('click', () => { filtro = cat; actualizar(); });
        filtros.append(b);
    }
    cerrar.addEventListener('click', () => visor.close());
    anterior.addEventListener('click', () => mover(-1));
    siguiente.addEventListener('click', () => mover(1));
    foto.addEventListener('error', () => {
        if (!actual || !visor.open) return;
        actual.rota = true;
        actualizar();
        if (visibles().length) ver(visibles()[0]); else visor.close();
    });
    visor.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            mover(e.key === 'ArrowLeft' ? -1 : 1);
        }
    });
    visor.addEventListener('click', e => {
        if (e.target !== visor) return;
        const r = visor.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) visor.close();
    });
    visor.addEventListener('close', () => {
        actual = null;
        if (origen?.isConnected && !origen.closest('[hidden]')) origen.focus();
        else filtros.querySelector('[aria-pressed="true"]')?.focus();
        origen = null;
    });

    actualizar();
    Promise.allSettled(categorias.map(cargar)).then(resultados => {
        const ids = new Set();
        fotos = resultados.flatMap(r => r.status === 'fulfilled' ? r.value : []).filter(p => {
            if (ids.has(p.id)) return false;
            ids.add(p.id);
            return true;
        });
        fallo = resultados.some(r => r.status === 'rejected');
        lista.replaceChildren(...fotos.map(crearTarjeta));
    }).catch(()=>{
        fallo=true;
    }).finally(()=>{
        cargando=false;
        sucreCarga.marcar(mensaje,false,lista);
        actualizar();
    });
})();

/* ==================================================
   RECOMENDADOR — coincidencias por sabor y colección
   Sin seguimiento, datos personales ni perfiles guardados.
   ================================================== */
const sucreRecomendador = (() => {
    const sabores = {
        chocolate: {nombre:'Chocolate', palabras:/\b(chocolate|chocolat|cacao)\b/},
        frutas: {nombre:'Frutas', palabras:/\b(fruta[s]?|frutal(?:es)?|frutos rojos|frambuesa[s]?|fresa[s]?|cereza[s]?|manzana[s]?|durazno[s]?|limon|naranja[s]?|arandano[s]?)\b/},
        vainilla: {nombre:'Vainilla', palabras:/\b(vainilla|vanille)\b/},
        cafe: {nombre:'Café', palabras:/\b(cafe|espresso|expreso|moka)\b/},
        citricos: {nombre:'Cítricos', palabras:/\b(limon|naranja[s]?|citric[oa]s?|mandarina[s]?)\b/},
        'frutos-secos': {nombre:'Frutos secos', palabras:/\b(almendra[s]?|avellana[s]?|pistacho[s]?|nuez|nueces|praline)\b/},
        caramelo: {nombre:'Caramelo', palabras:/\b(caramelo|caramel)\b/}
    };
    const normalizar = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    function seleccionar(datos, elegidos, categoria, estado) {
        const seleccion = [...new Set(elegidos)].filter(s => Object.hasOwn(sabores,s));
        const disponibles = datos.filter(p => (categoria === 'todas' || p.cat === categoria) && estado(p.id) === 'disponible');
        const evaluados = disponibles.map(p => {
            const nombre = normalizar(p.nombre);
            // No confundir sugerencias de acompañamiento (p. ej. café) con el sabor.
            const descripcion = normalizar(p.descripcion).split(/\b(?:acompanar|acompanado|acompanada|para compartir|ideal con|combina con)\b/)[0];
            const coincidencias = seleccion.filter(s => sabores[s].palabras.test(nombre) || sabores[s].palabras.test(descripcion));
            const puntos = coincidencias.reduce((n,s) => n + (sabores[s].palabras.test(nombre) ? 3 : 1),0);
            return {...p, coincidencias, puntos};
        }).filter(p => !seleccion.length || p.coincidencias.length);
        if (seleccion.length) return evaluados.sort((a,b)=>b.coincidencias.length-a.coincidencias.length || b.puntos-a.puntos);
        // Si no eligió sabores, alternar categorías para una selección variada.
        const grupos = new Map();
        for (const p of evaluados) {
            if (!grupos.has(p.cat)) grupos.set(p.cat,[]);
            grupos.get(p.cat).push(p);
        }
        const orden = [];
        while (orden.length < evaluados.length) {
            for (const g of grupos.values()) if (g.length) orden.push(g.shift());
        }
        return orden;
    }
    return {sabores, seleccionar};
})();

(() => {
    const pie = [...document.querySelectorAll('.footer-grid > div')]
        .find(el=>el.querySelector('a[href="index.html#fundadores"]'));
    if (pie && !pie.querySelector('a[href="recomendador.html"]')) {
        const a=document.createElement('a');
        a.href='recomendador.html';a.textContent='Recomendaciones';pie.append(a);
    }
    const inicio=document.querySelector('.gallery-home-link');
    if (inicio && !inicio.querySelector('a[href="recomendador.html"]')) {
        const a=document.createElement('a');
        a.href='recomendador.html';a.textContent='Encuentra tu favorito ↗';a.className='login-button';
        inicio.append(a);
    }
    const main=document.querySelector('#recomendador.recommend-main');
    if (!main) return;
    const categorias=sucreComparador.categorias;
    const form=main.querySelector('#recommend-form');
    const submit=form.querySelector('[type="submit"]');
    const carga=form.querySelector('.recommend-load');
    const resultados=main.querySelector('#recommend-results');
    const conteo=resultados.querySelector('#recommend-count');
    const grid=resultados.querySelector('.recommend-grid');
    const mas=resultados.querySelector('.recommend-more');
    let datos=[], seleccion=[], limite=6, preferencias=null;

    async function leer(cat) {
        const html=await sucreCarga.texto(cat+'.html',6000);
        const plantilla=document.createElement('template');
        plantilla.innerHTML=html;
        return [...plantilla.content.querySelectorAll('.product-grid .product')].flatMap((tarjeta,i)=>{
            const id=sucreCatalogo.claveTarjeta(tarjeta,cat,i);
            const ficha=sucreComparador.extraer(tarjeta,id);
            const nombre=tarjeta.querySelector('.product-info h3')?.textContent.trim();
            if (!ficha || !nombre) return [];
            return [{...ficha,nombre,cat}];
        });
    }

    function tarjeta(p) {
        const card=document.createElement('article');
        card.className='recommend-card';
        const visual=document.createElement('div');
        visual.className='recommend-visual';
        // Mostrar el arte original solo si existe. Nunca sustituir fotos del proyecto.
        const marca=document.createElement('span');
        marca.textContent='✦';marca.setAttribute('aria-hidden','true');
        visual.append(marca);
        if(p.imagen){
            const img=document.createElement('img');
            img.alt=p.nombre;img.loading='lazy';img.decoding='async';
            img.addEventListener('error',()=>img.remove(),{once:true});
            img.src=p.imagen;
            visual.append(img);
        }
        const cuerpo=document.createElement('div');
        cuerpo.className='recommend-copy';
        const cat=document.createElement('span');cat.className='eyebrow';cat.textContent=categorias[p.cat];
        const h=document.createElement('h3');h.className='recommend-name';h.textContent=p.nombre;
        cuerpo.append(cat,h);
        if(p.descripcion){
            const d=document.createElement('p');d.textContent=p.descripcion;cuerpo.append(d);
        }
        if(p.coincidencias.length){
            const razones=document.createElement('div');razones.className='recommend-matches';
            const etiqueta=document.createElement('small');etiqueta.textContent='Coincidencias';razones.append(etiqueta);
            p.coincidencias.forEach(s=>{
                const chip=document.createElement('span');chip.textContent=sucreRecomendador.sabores[s].nombre;razones.append(chip);
            });
            cuerpo.append(razones);
        }
        const precio=sucreAdminCatalogo.leer()[p.id]?.precio ?? p.precio;
        if(sucreAdminCatalogo.precioValido(precio)){
            const valor=document.createElement('p');valor.className='price';valor.textContent=sucreFormatoCLP.format(precio);
            cuerpo.append(valor);
        }
        if(p.pack>1){
            const pack=document.createElement('small');pack.textContent=p.pack+' unidades por bandeja';cuerpo.append(pack);
        }
        const link=document.createElement('a');
        link.className='login-button';link.href=sucreComparador.enlace(p.id);link.textContent='Ver producto ↗';
        cuerpo.append(link);card.append(visual,cuerpo);return card;
    }
    function mostrar(agregar=false){
        const parte=seleccion.slice(agregar?grid.children.length:0,limite);
        if(agregar)grid.append(...parte.map(tarjeta));else grid.replaceChildren(...parte.map(tarjeta));
        conteo.textContent=seleccion.length?seleccion.length+(seleccion.length===1?' producto encontrado.':' productos encontrados.'):'No encontramos coincidencias. Prueba otros sabores o elige otra colección.';
        mas.hidden=seleccion.length<=limite;
        resultados.hidden=false;
    }
    function recalcular(){
        if(!preferencias)return;
        seleccion=sucreRecomendador.seleccionar(datos,preferencias.sabores,preferencias.categoria,sucreCatalogo.estado);
        mostrar();
    }
    form.addEventListener('submit',e=>{
        e.preventDefault();
        const opciones=new FormData(form);
        preferencias={sabores:opciones.getAll('sabor'),categoria:opciones.get('categoria')};
        limite=6;recalcular();
        const reducir=document.documentElement.dataset.sucreMotion==='off';
        resultados.scrollIntoView({behavior:reducir?'instant':'smooth',block:'start'});
    });
    form.addEventListener('reset',()=>{
        preferencias=null;seleccion=[];limite=6;resultados.hidden=true;
        grid.replaceChildren();
    });
    mas.addEventListener('click',()=>{
        const n=grid.children.length;
        limite+=6;mostrar(true);
        // Si el botón desaparece, conservar la navegación por teclado.
        if(mas.hidden)grid.children[n]?.querySelector('a')?.focus();
    });
    window.addEventListener('storage',e=>{
        if(e.key===sucreAdminCatalogo.clave||e.key===null)recalcular();
    });
    carga.textContent='Cargando catálogo…';
    sucreCarga.marcar(carga,true,grid);
    Promise.allSettled(Object.keys(categorias).map(leer)).then(valores=>{
        const ids=new Set();
        datos=valores.flatMap(v=>v.status==='fulfilled'?v.value:[]).filter(p=>{
            if(ids.has(p.id))return false;ids.add(p.id);return true;
        });
        submit.disabled=!datos.length;
        carga.textContent=!datos.length?'No se pudo cargar el catálogo. Abre la tienda con Live Server o vuelve a conectarte.':
            valores.some(v=>v.status==='rejected')?'Algunas colecciones no se pudieron consultar.':'';
    }).catch(()=>{
        submit.disabled=true;
        carga.textContent='No se pudo cargar el catálogo. Abre la tienda con Live Server o vuelve a conectarte.';
    }).finally(()=>sucreCarga.marcar(carga,false,grid));
})();

/* GUÍA DE CONSERVACIÓN */
(() => {
    const filtro = document.querySelector('#care-filter');
    if (!filtro) return;
    const tarjetas = document.querySelectorAll('#conservacion [data-care]');
    filtro.addEventListener('change', () => {
        tarjetas.forEach(tarjeta => {
            tarjeta.hidden = filtro.value !== 'all' && tarjeta.dataset.care !== filtro.value;
        });
    });
})();

/* MARIDAJES */
(() => {
    const filtro = document.querySelector('#pairing-filter');
    if (!filtro) return;
    const tarjetas = document.querySelectorAll('#maridajes [data-pairing]');
    const contador = document.querySelector('#pairing-count');
    function actualizar() {
        let visibles = 0;
        tarjetas.forEach(tarjeta => {
            tarjeta.hidden = filtro.value !== 'all' && tarjeta.dataset.pairing !== filtro.value;
            if (!tarjeta.hidden) visibles++;
        });
        contador.textContent = `${visibles} combinaciones`;
    }
    filtro.addEventListener('change', actualizar);
    actualizar();
})();

/* ==================================================
   BUSCADOR DE NUESTRA CARTA
   Filtra las filas existentes, sin alterar sus precios ni enlaces.
   ================================================== */
(() => {
    if (!document.body.classList.contains('carta-page')) return;
    const portada = document.querySelector('.carta-portada');
    const secciones = [...document.querySelectorAll('.carta-seccion')];
    if (!portada || !secciones.length || document.querySelector('#carta-search')) return;

    const normalizar = texto => String(texto || '')
        .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
        .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const registros = secciones.map(seccion=>({
        elemento:seccion,
        titulo:seccion.querySelector('h2'),
        grupos:[...seccion.querySelectorAll('.carta-grupo')].map(grupo=>({
            elemento:grupo,
            titulo:grupo.querySelector('h3'),
            filas:[...grupo.querySelectorAll('li')].filter(li=>li.querySelector('.carta-nombre')).map(li=>({
                elemento:li,
                nombre:li.querySelector('.carta-nombre')
            }))
        }))
    }));
    const total = registros.reduce((n,s)=>n+s.grupos.reduce((m,g)=>m+g.filas.length,0),0);
    if(!total) return;

    const bloque = document.createElement('section');
    bloque.className = 'carta-search-block';
    bloque.setAttribute('aria-label','Buscar en la carta');
    bloque.innerHTML = `
        <label for="carta-search">Buscar en la carta</label>
        <div class="carta-search-row">
            <input id="carta-search" type="search" autocomplete="off" placeholder="Busca un producto o categoría…">
            <button type="button" class="login-button carta-search-clear" hidden>Limpiar búsqueda</button>
        </div>
        <p class="carta-search-count" role="status" aria-live="polite"></p>
        <p class="carta-search-empty" hidden>No encontramos productos con esa búsqueda.</p>
    `;
    portada.after(bloque);
    const input=bloque.querySelector('#carta-search');
    const limpiar=bloque.querySelector('.carta-search-clear');
    const contador=bloque.querySelector('.carta-search-count');
    const vacio=bloque.querySelector('.carta-search-empty');

    function filtrar(){
        const consulta=normalizar(input.value).split(' ').filter(Boolean);
        let visibles=0;
        for(const seccion of registros){
            let visiblesSeccion=0;
            for(const grupo of seccion.grupos){
                let visiblesGrupo=0;
                for(const fila of grupo.filas){
                    const texto=normalizar([
                        fila.nombre.textContent, grupo.titulo?.textContent, seccion.titulo?.textContent
                    ].join(' '));
                    const coincide=consulta.every(palabra=>texto.includes(palabra));
                    fila.elemento.hidden=!coincide;
                    if(coincide)visiblesGrupo++;
                }
                grupo.elemento.hidden=consulta.length>0 && grupo.filas.length>0 && visiblesGrupo===0;
                visiblesSeccion+=visiblesGrupo;
                visibles+=visiblesGrupo;
            }
            seccion.elemento.hidden=consulta.length>0 && visiblesSeccion===0;
        }
        limpiar.hidden=!input.value;
        contador.textContent=consulta.length ? visibles+' de '+total+' productos' : '';
        vacio.hidden=!consulta.length || visibles!==0;
    }
    input.addEventListener('input',filtrar);
    limpiar.addEventListener('click',()=>{
        input.value='';
        filtrar();
        input.focus();
    });
    input.addEventListener('keydown',e=>{
        if(e.key==='Escape' && input.value){
            input.value='';
            filtrar();
        }
    });
    // Mantener las categorías estáticas: si una está oculta por el filtro,
    // restaurar la carta antes de que el enlace haga su desplazamiento habitual.
    document.querySelectorAll('.carta-tabs a[href^="#"]').forEach(enlace=>{
        enlace.addEventListener('click',()=>{
            const destino=document.getElementById(enlace.hash.slice(1));
            if(destino?.hidden){
                input.value='';
                filtrar();
            }
        });
    });
    // Las búsquedas se adaptan a los nombres visibles al cambiar de idioma.
    new MutationObserver(()=>{if(input.value)filtrar();}).observe(document.documentElement,{
        attributes:true,attributeFilter:['lang']
    });
    filtrar();
})();

/* ==================================================
   BANDEJAS PERSONALIZADAS — 6 o 12 piezas individuales
   Catálogo real, precios actuales y confirmación atómica.
   ================================================== */
(() => {
    const grupo=[...document.querySelectorAll('.footer-grid > div')].find(el=>el.querySelector('a[href="personalizar.html"]'));
    if(grupo&&!grupo.querySelector('a[href="bandejas.html"]')){
        const a=document.createElement('a');a.href='bandejas.html';a.textContent='Bandejas personalizadas';grupo.append(a);
    }
    const pagina=location.pathname.split('/').pop()||'index.html';
    const inicio=document.querySelector('.gallery-home-link');
    if(pagina==='index.html'&&inicio&&!inicio.querySelector('a[href="bandejas.html"]')){
        const a=document.createElement('a');a.className='login-button';a.href='bandejas.html';a.textContent='Arma una bandeja ↗';inicio.append(a);
    }
    const main=document.querySelector('#bandejas.tray-main');
    if(!main)return;
    const grid=main.querySelector('.tray-grid');
    const filtro=main.querySelector('#tray-category');
    const tamanos=[...main.querySelectorAll('input[name="tray-size"]')];
    const carga=main.querySelector('.tray-load'),vacio=main.querySelector('.tray-empty');
    const estado=main.querySelector('.tray-status');
    const agregar=main.querySelector('.tray-add'),limpiar=main.querySelector('.tray-clear');
    const medidor=main.querySelector('.tray-meter'),progreso=main.querySelector('.tray-progress');
    const slots=main.querySelector('.tray-slots'),lineas=main.querySelector('.tray-lines'),totalUI=main.querySelector('.tray-total strong');
    let capacidad=6,datos=new Map(),seleccion=new Map(),ocupado=false,cargando=true;
    const filas=new Map(), preciosMostrados=new Map();
    const cantidad=()=>[...seleccion.values()].reduce((n,x)=>n+x,0);
    const precio=p=>sucreAdminCatalogo.leer()[p.claveProducto]?.precio??p.precioBase;
    const disponible=p=>p&&p.unidadesBandeja===1&&sucreCatalogo.estado(p.claveProducto)==='disponible';
    function equilibrar(){
        for(const id of seleccion.keys()) {
            if(!disponible(datos.get(id)))seleccion.delete(id);
            else seleccion.set(id,Math.min(seleccion.get(id),sucreAdminCatalogo.existencia(id)));
        }
    }
    function imagen(p){
        const el=document.createElement('span');el.className='tray-photo';
        el.setAttribute('aria-hidden','true');
        el.textContent='✦';
        if(p?.imagen){
            const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';
            img.addEventListener('error',()=>img.remove(),{once:true});
            img.src=p.imagen;
            el.append(img);
        }
        return el;
    }
    function mover(id,delta){
        if(ocupado||!disponible(datos.get(id)))return;
        const n=(seleccion.get(id)||0)+delta;
        if(n<0||cantidad()+delta>capacidad||n>sucreAdminCatalogo.existencia(id))return;
        if(n)seleccion.set(id,n);else seleccion.delete(id);
        estado.textContent='';render();
    }
    function crear(p){
        const id=p.claveProducto,card=document.createElement('article');card.className='tray-card';
        const visual=imagen(p),info=document.createElement('div');info.className='tray-copy';
        const cat=document.createElement('small');cat.className='eyebrow';cat.textContent=sucreComparador.categorias[id.split('-')[0]];
        const nombre=document.createElement('h3');nombre.textContent=p.nombre;
        const costo=document.createElement('p');costo.className='price';
        const controles=document.createElement('div');controles.className='tray-stepper';
        const menos=document.createElement('button'),mas=document.createElement('button'),n=document.createElement('output');
        menos.type=mas.type='button';menos.textContent='−';mas.textContent='+';
        menos.setAttribute('aria-label','Quitar una unidad');mas.setAttribute('aria-label','Añadir una unidad');
        menos.setAttribute('aria-describedby','tray-name-'+id);mas.setAttribute('aria-describedby','tray-name-'+id);
        nombre.id='tray-name-'+id;
        menos.onclick=()=>mover(id,-1);mas.onclick=()=>mover(id,1);
        controles.append(menos,n,mas);info.append(cat,nombre,costo,controles);card.append(visual,info);
        filas.set(id,{card,menos,mas,n,costo});return card;
    }
    function render(){
        equilibrar();
        const n=cantidad();let visibles=0;
        for(const [id,f] of filas){
            const p=datos.get(id),q=seleccion.get(id)||0;
            f.card.hidden=!disponible(p)||(filtro.value!=='todas'&&!id.startsWith(filtro.value+'-'));
            if(!f.card.hidden)visibles++;
            f.n.textContent=q;const importe=precio(p);preciosMostrados.set(id,importe);f.costo.textContent=sucreFormatoCLP.format(importe);
            f.menos.disabled=ocupado||!q;f.mas.disabled=ocupado||n>=capacidad||q>=sucreAdminCatalogo.existencia(id);
        }
        sucreCarga.marcar(carga,cargando,grid);
        sucreCarga.marcar(estado,ocupado&&!cargando);
        vacio.hidden=cargando||visibles>0;
        progreso.textContent=n+' / '+capacidad;medidor.max=capacidad;medidor.value=n;
        const mini=[];const lista=[];
        let total=0;
        for(const [id,q] of seleccion){
            const p=datos.get(id);total+=q*precio(p);
            for(let i=0;i<q;i++)mini.push(imagen(p));
            const li=document.createElement('li'),nombre=document.createElement('span'),importe=document.createElement('strong');
            nombre.textContent=q+' × '+p.nombre;importe.textContent=sucreFormatoCLP.format(q*precio(p));
            li.append(nombre,importe);lista.push(li);
        }
        while(mini.length<capacidad){const el=document.createElement('span');el.className='tray-slot-empty';el.textContent='+';mini.push(el);}
        slots.replaceChildren(...mini);lineas.replaceChildren(...lista);
        totalUI.textContent=sucreFormatoCLP.format(total);
        agregar.disabled=ocupado||cargando||n!==capacidad||!sucreBandejaCarrito;
        limpiar.disabled=ocupado||!n;
        filtro.disabled=ocupado;
        tamanos.forEach(r=>{r.disabled=ocupado;r.checked=Number(r.value)===capacidad;});
    }
    async function cargar(){
        cargando=true;carga.textContent='Cargando catálogo…';render();
        const pedidos=Object.keys(products).filter(sucreBandeja.admitido).map(id=>({id,cantidad:1,precio:0}));
        const respuesta=await sucreRepetirPedido.cargar(sucreBandeja.pedido(pedidos));
        datos=new Map([...respuesta.datos].filter(([id,p])=>sucreBandeja.admitido(id)&&p.unidadesBandeja===1));
        filas.clear();grid.replaceChildren(...[...datos.values()].map(crear));
        cargando=false;
        carga.textContent=!datos.size?'No se pudo cargar el catálogo. Abre la tienda con Live Server o vuelve a conectarte.':
            respuesta.verificadas.size<sucreBandeja.categorias.length?'Algunas colecciones no se pudieron consultar.':'';
        render();
    }
    tamanos.forEach(r=>r.addEventListener('change',()=>{
        const nueva=Number(r.value);
        if(cantidad()>nueva){estado.textContent='Quita algunas piezas para reducir el tamaño.';render();return;}
        capacidad=nueva;estado.textContent='';render();
    }));
    filtro.addEventListener('change',render);
    limpiar.addEventListener('click',()=>{seleccion.clear();estado.textContent='';render();});
    agregar.addEventListener('click',async()=>{
        if(ocupado||cantidad()!==capacidad)return;
        const pedido=[...seleccion].map(([id,q])=>({id,cantidad:q,precio:preciosMostrados.get(id)}));
        ocupado=true;estado.textContent='Comprobando disponibilidad…';render();
        try{
            const respuesta=await sucreBandejaCarrito.confirmar(pedido,capacidad);
            if(respuesta.estado==='ok'){seleccion.clear();estado.textContent='Bandeja añadida al carrito.';}
            else if(respuesta.estado==='cambio'){
                await cargar();
                estado.textContent='Cambió el precio, la disponibilidad o el límite del carrito. Revisa tu selección antes de añadirla.';
            }else estado.textContent='No se pudo añadir la bandeja.';
        }catch{estado.textContent='No se pudo añadir la bandeja.';}
        finally{ocupado=false;render();}
    });
    window.addEventListener('storage',e=>{if(e.key===sucreAdminCatalogo.clave||e.key===null)render();});
    cargar().catch(()=>{cargando=false;carga.textContent='No se pudo cargar el catálogo. Abre la tienda con Live Server o vuelve a conectarte.';render();});
})();

/* ==================================================
   COMPLEMENTOS — acceso desde el resumen del pedido
   ================================================== */
(() => {
    const resumen=document.querySelector('#checkout-content .checkout-summary');
    if(!resumen||resumen.querySelector('.checkout-extras-link'))return;
    const enlace=document.createElement('a');
    enlace.href='complementos.html';
    enlace.textContent='Añadir complementos ↗';
    enlace.className='login-button checkout-extras-link';
    const titulo=resumen.querySelector('h2');
    if(titulo)titulo.after(enlace);else resumen.prepend(enlace);
})();

/* ==================================================
   LISTAS DE DESEOS — colecciones privadas de demostración.
   No se modifican los favoritos, el carrito ni la cuenta.
   ================================================== */
const sucreListasDeseos = (() => {
    const clave = 'sucreCherryListasDeseos';
    const normalizar = nombre => typeof nombre === 'string' ? nombre.trim().replace(/\s+/g, ' ').slice(0, 40) : '';
    const iguales = (a, b) => a.localeCompare(b, 'es', {sensitivity:'base'}) === 0;
    function leer() {
        try {
            const datos = JSON.parse(localStorage.getItem(clave) || '[]');
            if (!Array.isArray(datos)) return [];
            const resultado = [];
            for (const lista of datos) {
                if (!lista || typeof lista.id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(lista.id)) continue;
                const nombre = normalizar(lista.nombre);
                if (!nombre || resultado.some(l => l.id === lista.id || iguales(l.nombre,nombre))) continue;
                resultado.push({id:lista.id,nombre,productos:sucreCompartirFavoritos.validar(lista.productos)});
                if (resultado.length >= 20) break;
            }
            return resultado;
        } catch { return []; }
    }
    function guardar(datos) {
        try { localStorage.setItem(clave, JSON.stringify(datos)); return true; }
        catch { return false; }
    }
    function crear(nombre) {
        nombre = normalizar(nombre);
        const datos = leer();
        if (!nombre) return {estado:'invalido'};
        if (datos.some(l => iguales(l.nombre,nombre))) return {estado:'duplicado'};
        if (datos.length >= 20) return {estado:'limite'};
        let id;
        do { id = 'lista-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,12); }
        while (datos.some(l => l.id === id));
        datos.push({id,nombre,productos:[]});
        return guardar(datos) ? {estado:'ok',id} : {estado:'error'};
    }
    function renombrar(id,nombre) {
        nombre = normalizar(nombre);
        const datos = leer(), lista = datos.find(l=>l.id===id);
        if (!lista || !nombre) return 'invalido';
        if (datos.some(l=>l.id!==id && iguales(l.nombre,nombre))) return 'duplicado';
        lista.nombre=nombre;
        return guardar(datos) ? 'ok' : 'error';
    }
    function eliminar(id) {
        const datos=leer();
        if (!datos.some(l=>l.id===id)) return 'invalido';
        return guardar(datos.filter(l=>l.id!==id)) ? 'ok' : 'error';
    }
    function agregar(id,productos) {
        const datos=leer(), lista=datos.find(l=>l.id===id);
        if (!lista) return 'invalido';
        const nuevos=sucreCompartirFavoritos.validar([...lista.productos,...sucreCompartirFavoritos.validar(productos)]);
        if (nuevos.length===lista.productos.length) return 'sin-cambios';
        lista.productos=nuevos;
        return guardar(datos) ? 'ok' : 'error';
    }
    function quitar(id,producto) {
        const datos=leer(), lista=datos.find(l=>l.id===id);
        if (!lista || !lista.productos.includes(producto)) return 'invalido';
        lista.productos=lista.productos.filter(p=>p!==producto);
        return guardar(datos) ? 'ok' : 'error';
    }
    return {clave,leer,crear,renombrar,eliminar,agregar,quitar};
})();

// Accesos compartidos, sin repetir enlaces en páginas que ya los incluyen.
(() => {
    const panel=document.querySelector('.account-dropdown');
    const pie=document.querySelector('.footer-grid a[href="perfil.html"]')?.parentElement ||
        document.querySelector('.footer-grid a[href="registrarse.html"]')?.parentElement;
    const favoritos=document.querySelector('#profile-favorites');
    function crearEnlace() {
        const a=document.createElement('a');
        a.href='listas.html'; a.textContent='Listas de deseos';
        if(document.querySelector('#wish-lists')) a.setAttribute('aria-current','page');
        return a;
    }
    for(const zona of [panel,pie]) {
        if(zona && !zona.querySelector('a[href="listas.html"]')) zona.append(crearEnlace());
    }
    if(favoritos && !favoritos.parentElement.querySelector('a[href="listas.html"]')) {
        const a=crearEnlace(); a.className='login-button wish-profile-link';
        favoritos.parentElement.append(a);
    }
})();

// Interfaz de las listas.
(() => {
    if(!document.querySelector('#wish-lists')) return;
    const S=sucreListasDeseos, C=sucreCompartirFavoritos;
    const $=id=>document.getElementById(id);
    const estado=$('wish-status'), opciones=$('wish-product'), filas=$('wish-products');
    const tabs=$('wish-tabs'), confirmar=$('wish-confirm');
    let activa=S.leer()[0]?.id || '';
    const mensajes = {
        duplicado:'Ya existe una lista con ese nombre.',
        invalido:'Revisa el nombre o la lista seleccionada.',
        limite:'Puedes crear hasta 20 listas.',
        error:'No se pudo guardar la lista en este navegador.',
        'sin-cambios':'Esos productos ya están guardados o no hay favoritos para copiar.'
    };
    const informar=(resultado,exito)=>{estado.textContent=resultado==='ok'?exito:(mensajes[resultado]||mensajes.error);};
    function render() {
        const datos=S.leer();
        if (!datos.some(l=>l.id===activa)) activa=datos[0]?.id||'';
        const lista=datos.find(l=>l.id===activa);
        tabs.replaceChildren();
        for(const l of datos) {
            const boton=document.createElement('button');
            boton.type='button'; boton.className='wish-tab'; boton.dataset.listId=l.id;
            boton.setAttribute('aria-pressed',String(l.id===activa));
            const nombre=document.createElement('span'); nombre.dataset.listCustom=''; nombre.textContent=l.nombre;
            const cantidad=document.createElement('span'); cantidad.textContent=l.productos.length;
            boton.append(nombre,cantidad);
            boton.addEventListener('click',()=>{
                activa=l.id; estado.textContent=''; confirmar.hidden=true; render();
                tabs.querySelector('[data-list-id="'+activa+'"]')?.focus();
            });
            tabs.append(boton);
        }
        $('wish-empty').hidden=!!lista;
        $('wish-content').hidden=!lista;
        if(!lista) return;
        $('wish-active-name').textContent=lista.nombre;
        $('wish-new-name').value=lista.nombre;
        $('wish-count').textContent=lista.productos.length;
        const seleccion=opciones.value;
        opciones.replaceChildren();
        const inicio=document.createElement('option'); inicio.value=''; inicio.textContent='Selecciona un producto'; opciones.append(inicio);
        for(const [id,nombre] of Object.entries(products)) {
            if(lista.productos.includes(id)) continue;
            const option=document.createElement('option');
            option.value=id; option.textContent=nombre; opciones.append(option);
        }
        if([...opciones.options].some(o=>o.value===seleccion)) opciones.value=seleccion;
        $('wish-add').querySelector('button').disabled=opciones.options.length<2;
        $('wish-import').disabled=!sucrePerfil.favoritos().some(p=>Object.hasOwn(products,p.id)&&!lista.productos.includes(p.id));
        filas.replaceChildren();
        $('wish-products-empty').hidden=lista.productos.length>0;
        for(const id of lista.productos) {
            const li=document.createElement('li');
            const enlace=document.createElement('a'); enlace.className='wish-product-name'; enlace.href=C.ruta(id);
            const categoria=document.createElement('small'); categoria.textContent=C.categorias[id.split('-')[0]]||'';
            const nombre=document.createElement('strong'); nombre.textContent=products[id];
            enlace.append(categoria,nombre);
            const quitar=document.createElement('button'); quitar.type='button'; quitar.className='login-button'; quitar.textContent='Quitar';
            quitar.addEventListener('click',()=>{
                informar(S.quitar(activa,id),'Producto quitado de la lista.'); render(); opciones.focus();
            });
            li.append(enlace,quitar); filas.append(li);
        }
    }
    $('wish-create').addEventListener('submit',e=>{
        e.preventDefault(); const resultado=S.crear($('wish-name').value);
        informar(resultado.estado,'Lista creada.');
        if(resultado.estado==='ok') { activa=resultado.id; $('wish-name').value=''; confirmar.hidden=true; render(); }
    });
    $('wish-rename').addEventListener('submit',e=>{
        e.preventDefault(); const resultado=S.renombrar(activa,$('wish-new-name').value);
        informar(resultado,'Nombre actualizado.'); if(resultado==='ok')render();
    });
    $('wish-add').addEventListener('submit',e=>{
        e.preventDefault(); if(!opciones.value)return;
        informar(S.agregar(activa,[opciones.value]),'Producto guardado en la lista.'); render();
    });
    $('wish-import').addEventListener('click',()=>{
        informar(S.agregar(activa,sucrePerfil.favoritos().map(p=>p.id)),'Favoritos copiados a la lista.'); render();
    });
    $('wish-delete').addEventListener('click',()=>{confirmar.hidden=false;$('wish-delete-no').focus();});
    $('wish-delete-no').addEventListener('click',()=>{confirmar.hidden=true;$('wish-delete').focus();});
    $('wish-delete-yes').addEventListener('click',()=>{
        const resultado=S.eliminar(activa);
        informar(resultado,'Lista eliminada.');
        confirmar.hidden=true; render(); $('wish-name').focus();
    });
    window.addEventListener('storage',e=>{if(e.key===S.clave||e.key===null){confirmar.hidden=true;render();}});
    document.addEventListener('sucre-favoritos-actualizados',render);
    render();
})();

// REVISTA SUCRÉ — enlace editorial compartido en el pie de página.
(() => {
    const footer = document.querySelector('.footer-grid');
    if (!footer || footer.querySelector('a[href="revista.html"]')) return;
    const referencia = footer.querySelector('a[href="galeria.html"], a[href="index.html#fundadores"], a[href="index.html#resenas"]');
    if (!referencia) return;
    const enlace = document.createElement('a');
    enlace.href = 'revista.html';
    enlace.textContent = 'Revista Sucré';
    referencia.before(enlace);
})();

// RECETARIO SUCRÉ — acceso editorial y filtros de dificultad.
(() => {
    const footer = document.querySelector('.footer-grid');
    const revista = footer?.querySelector('a[href="revista.html"]');
    if (revista && !footer.querySelector('a[href="recetario.html"]')) {
        const enlace = document.createElement('a');
        enlace.href = 'recetario.html';
        enlace.textContent = 'Recetario Sucré';
        revista.after(enlace);
    }
    const filtros = document.querySelector('.recipe-filters');
    const grid = document.querySelector('#recipe-grid');
    const estado = document.querySelector('#recipe-status');
    if (!filtros || !grid || !estado) return;
    const botones = [...filtros.querySelectorAll('[data-recipe-filter]')];
    const tarjetas = [...grid.querySelectorAll('[data-recipe-level]')];
    const mensajes = {
        todas: 'Mostrando todas las recetas.',
        facil: 'Mostrando recetas de nivel fácil.',
        intermedio: 'Mostrando recetas de nivel intermedio.',
        avanzado: 'Mostrando recetas de nivel avanzado.'
    };
    function filtrar(nivel) {
        if (!Object.hasOwn(mensajes,nivel)) return;
        for (const boton of botones) {
            boton.setAttribute('aria-pressed', String(boton.dataset.recipeFilter === nivel));
        }
        for (const tarjeta of tarjetas) {
            tarjeta.hidden = nivel !== 'todas' && tarjeta.dataset.recipeLevel !== nivel;
        }
        estado.textContent = mensajes[nivel];
    }
    for (const boton of botones) {
        boton.addEventListener('click', () => filtrar(boton.dataset.recipeFilter));
    }
    filtros.hidden = false;
})();

// NUESTRA FILOSOFÍA — acceso desde la sección La maison del footer.
(() => {
    const pie=document.querySelector('.footer-grid');
    if(!pie || pie.querySelector('a[href="filosofia.html"]')) return;
    const referencia=pie.querySelector('a[href="index.html#fundadores"],a[href="index.html#resenas"],a[href="revista.html"]');
    if(!referencia) return;
    const enlace=document.createElement('a');
    enlace.href='filosofia.html';
    enlace.textContent='Nuestra filosofía';
    referencia.before(enlace);
})();

// CARTA IMPRIMIBLE — utiliza las filas y precios existentes de la carta.
// El propio navegador permite imprimir o elegir "Guardar como PDF".
(() => {
    if (!document.body.classList.contains('carta-page')) return;
    const portada=document.querySelector('.carta-portada');
    if (!portada || !document.querySelector('.carta-seccion .carta-nombre') ||
        portada.querySelector('.carta-print-actions')) return;
    const acciones=document.createElement('div');
    acciones.className='carta-print-actions';
    const boton=document.createElement('button');
    boton.type='button';
    boton.className='login-button carta-print-button';
    boton.textContent='Imprimir / guardar PDF';
    boton.addEventListener('click',()=>window.print());
    acciones.append(boton);
    portada.append(acciones);
})();


// MIGAS DE PAN — una ruta estructural única, no un historial de visitas.
(() => {
    const inicio=['Inicio','index.html'];
    const colecciones=['Colecciones','index.html#coleccion'];
    const especiales=['Colecciones especiales','colecciones.html'];
    const rutas={
        'pasteles.html': ['Pasteles',colecciones],
        'cupcakes.html': ['Cupcakes',colecciones],
        'eclairs.html': ['Éclairs',colecciones],
        'boulangerie.html': ['Boulangerie',colecciones],
        'sorpresas.html': ['Cajas sorpresa',colecciones],
        'colecciones.html': ['Colecciones especiales',colecciones],
        'ediciones.html': ['Ediciones especiales',especiales],
        'temporada.html': ['De temporada',especiales],
        'personalizar.html': ['Personaliza tu pastel',['Pasteles','pasteles.html']],
        'bandejas.html': ['Bandejas personalizadas',colecciones],
        'comparador.html': ['Comparador',colecciones],
        'complementos.html': ['Complementos',colecciones],
        'recomendador.html': ['Recomendaciones',colecciones],
        'galeria.html': ['Galería',colecciones],
        'pedido.html': ['Tu pedido',colecciones],
        'carta.html': ['Nuestra carta'],
        'contacto.html': ['Contacto'],
        'preguntas.html': ['Preguntas frecuentes'],
        'reservas.html': ['Reservar mesa'],
        'calendario.html': ['Calendario de eventos'],
        'regalos.html': ['Tarjetas de regalo'],
        'club.html': ['Club Sucré'],
        'perfil.html': ['Mi perfil'],
        'favoritos.html': ['Favoritos compartidos'],
        'listas.html': ['Listas de deseos'],
        'revista.html': ['Revista Sucré'],
        'recetario.html': ['Recetario Sucré'],
        'filosofia.html': ['Nuestra filosofía'],
        'mapa.html': ['Mapa del sitio'],
        'iniciar-sesion.html': ['Iniciar sesión'],
        'registrarse.html': ['Registrarse'],
        'recuperacion.html': ['Recuperar contraseña',['Iniciar sesión','iniciar-sesion.html']]
    };
    const ruta=location.pathname.split('/').pop().toLowerCase();
    if (!Object.hasOwn(rutas,ruta)) return;
    const main=document.querySelector('main');
    if (!main || main.querySelector('.sucre-breadcrumbs, [aria-label="Ruta de navegación"]')) return;

    const [nombre,padre]=rutas[ruta];
    const anterior=main.querySelector('a.crumb');
    // En formularios, colocar la ruta dentro de la tarjeta para no alterar su cuadrícula.
    const destino=anterior?.parentElement || main.querySelector(
        '.catalog-hero, .carta-portada, .contact-intro, .checkout-intro, .profile-intro, .faq-intro, .reservation-intro, .builder-intro, .form-card'
    );
    if (!destino) return;

    const nav=document.createElement('div');
    nav.className='sucre-breadcrumbs';
    nav.setAttribute('role','navigation');
    nav.setAttribute('aria-label','Ruta de navegación');
    const lista=document.createElement('ol');
    const rutaCompleta=padre?[inicio,padre]:[inicio];
    for (const [texto,href] of rutaCompleta) {
        const li=document.createElement('li');
        const link=document.createElement('a');
        link.href=href;link.textContent=texto;
        const separador=document.createElement('span');
        separador.className='breadcrumb-separator';
        separador.setAttribute('aria-hidden','true');separador.textContent='›';
        li.append(link,separador);lista.append(li);
    }
    const li=document.createElement('li');
    const actual=document.createElement('span');
    actual.textContent=nombre;
    actual.className='breadcrumb-current';
    actual.setAttribute('aria-current','page');
    li.append(actual);lista.append(li);nav.append(lista);
    // Sustituir el enlace de inicio anterior, en lugar de duplicarlo.
    if(anterior) anterior.replaceWith(nav);else destino.prepend(nav);
})();

/* ==================================================
   MENÚ DE CUENTA — organización y navegación accesible
   Reutiliza los elementos que crean los módulos anteriores.
   Conserva sus enlaces, eventos, idioma y funciones originales.
   ================================================== */
(() => {
    const panel = document.querySelector('.account-dropdown');
    if (!panel || panel.classList.contains('account-organized')) return;

    const titulo = panel.querySelector(':scope > strong');
    const saludo = panel.querySelector(':scope > p');
    const perfil = panel.querySelector('a[href="perfil.html"]');
    const acceso = panel.querySelector('a[href="iniciar-sesion.html"]');
    const registro = panel.querySelector('a[href="registrarse.html"]');
    const listas = panel.querySelector('a[href="listas.html"]');
    const club = panel.querySelector('a[href="club.html"]');
    const idioma = panel.querySelector('.language-picker');
    const preferencias = panel.querySelector('.preferences-open');
    const admin = panel.querySelector('a[href="admin.html"]');
    const salir = panel.querySelector(':scope > button.login-button');
    const originales = [...panel.children];

    // Los enlaces de navegación son filas reconocibles, no texto suelto.
    for (const enlace of [listas, club, admin, preferencias]) {
        enlace?.classList.add('account-nav-row');
    }
    salir?.classList.add('account-logout');
    saludo?.classList.add('account-greeting');

    // Marcar la ubicación actual sin depender del texto traducido.
    const pagina = location.pathname.split('/').pop();
    for (const enlace of [perfil, acceso, registro, listas, club, admin]) {
        if (enlace?.getAttribute('href') === pagina) {
            enlace.setAttribute('aria-current', 'page');
        }
    }

    function grupo(clase, elementos) {
        const nodos = elementos.filter(Boolean);
        if (!nodos.length) return;
        const bloque = document.createElement('div');
        bloque.className = 'account-section ' + clase;
        // Mover los nodos, no recrearlos: se mantienen los listeners.
        bloque.append(...nodos);
        panel.append(bloque);
    }

    const conocidos = new Set([titulo, saludo, perfil, acceso, registro, listas, club, idioma, preferencias, admin, salir]);
    const otros = originales.filter(el => !conocidos.has(el));
    grupo('account-identity', [titulo, saludo]);
    grupo('account-navigation', [perfil, acceso, registro, listas, club, ...otros]);
    grupo('account-settings', [idioma, preferencias]);
    grupo('account-management', [admin, salir]);

    panel.classList.add('account-organized');
})();

/* ==================================================
   ACCESOS RÁPIDOS — paleta de navegación (Ctrl / Cmd + K).
   No reemplaza el buscador de productos ni altera los datos de la cuenta.
   ================================================== */
(() => {
    if (document.body.matches('.admin-page, .receipt-page, .maintenance-page, .error-page')) return;
    const menu = document.querySelector('.account-organized .account-settings');
    const pie = document.querySelector('.footer-bottom') || document.querySelector('footer');
    const destino = menu || pie;
    if (!destino || document.querySelector('#sucre-command-dialog')) return;

    const paginas = [
        ['Inicio', 'index.html', 'home accueil portada'],
        ['Pasteles', 'pasteles.html', 'cakes gâteaux tartas'],
        ['Cupcakes', 'cupcakes.html', 'magdalenas'],
        ['Éclairs', 'eclairs.html', 'eclair choux'],
        ['Boulangerie', 'boulangerie.html', 'pan bread pain croissant'],
        ['Cajas sorpresa', 'sorpresas.html', 'surprise box boîte oferta'],
        ['Nuestra carta', 'carta.html', 'menu carte café té precios'],
        ['De temporada', 'temporada.html', 'navidad christmas noël'],
        ['Colecciones especiales', 'colecciones.html', 'special fêtes'],
        ['Personaliza tu pastel', 'personalizar.html', 'custom gâteau'],
        ['Bandejas personalizadas', 'bandejas.html', 'plateau trays'],
        ['Complementos', 'complementos.html', 'extras cadeaux'],
        ['Comparador', 'comparador.html', 'compare comparateur'],
        ['Recomendaciones', 'recomendador.html', 'recomendador suggestions'],
        ['Galería', 'galeria.html', 'fotos gallery'],
        ['Listas de deseos', 'listas.html', 'wishlist souhaits'],
        ['Club Sucré', 'club.html', 'puntos fidelidad loyalty'],
        ['Calendario de eventos', 'calendario.html', 'calendar calendrier fecha'],
        ['Reservar mesa', 'reservas.html', 'reserva reservation booking'],
        ['Tarjetas de regalo', 'regalos.html', 'gift carte cadeau'],
        ['Revista Sucré', 'revista.html', 'magazine artículos'],
        ['Recetario Sucré', 'recetario.html', 'recetas recipes recettes'],
        ['Nuestra filosofía', 'filosofia.html', 'historia maison philosophy'],
        ['Preguntas frecuentes', 'preguntas.html', 'faq ayuda help'],
        ['Mapa del sitio', 'mapa.html', 'site map plan du site páginas navegación'],
        ['Contacto', 'contacto.html', 'contacto contact consulta'],
        ['Administración (demo)', 'admin.html', 'admin gestión']
    ];
    if (sucrePerfil.activo()) paginas.splice(1, 0, ['Ver mi perfil', 'perfil.html', 'cuenta account profil pedidos']);
    else paginas.splice(1, 0, ['Iniciar sesión', 'iniciar-sesion.html', 'login connexion'], ['Registrarse', 'registrarse.html', 'register inscription']);

    const acciones = [
        ['Buscar productos', '.search-toggle, .search-mobile', 'lupa search recherche postres'],
        ['Carrito', '.cart-button', 'cart panier pedido'],
        ['Preferencias', '.footer-bottom .preferences-open, footer .preferences-open, .account-dropdown .preferences-open', 'settings paramètres tema idioma navidad']
    ].map(([titulo, selector, extra]) => ({titulo, selector, extra})).filter(a => document.querySelector(a.selector));
    const normalizar = valor => String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = menu ? 'account-nav-row sucre-command-open' : 'sucre-command-open';
    boton.setAttribute('aria-haspopup', 'dialog');
    boton.setAttribute('aria-controls', 'sucre-command-dialog');
    boton.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
    boton.innerHTML = '<span>Accesos rápidos</span><kbd aria-hidden="true">Ctrl K</kbd>';
    destino.append(boton);

    const dialogo = document.createElement('dialog');
    dialogo.id = 'sucre-command-dialog';
    dialogo.className = 'sucre-command-dialog';
    dialogo.setAttribute('aria-labelledby', 'sucre-command-title');
    dialogo.innerHTML = `
        <div class="sucre-command-heading">
            <h2 id="sucre-command-title">Accesos rápidos</h2>
            <button type="button" class="sucre-command-close" aria-label="Cerrar">×</button>
        </div>
        <label for="sucre-command-input" class="sucre-command-label">Buscar una página o acción</label>
        <input type="search" id="sucre-command-input" placeholder="Ej. carta, carrito, preferencias…" autocomplete="off">
        <ul class="sucre-command-results" aria-label="Resultados"></ul>
        <p class="sucre-command-empty" role="status" hidden>No hay coincidencias.</p>
        <div class="sucre-command-help"><span>↑ ↓ Navegar</span><span>Enter Abrir</span><span>Esc Cerrar</span></div>
    `;
    document.body.append(dialogo);
    const entrada = dialogo.querySelector('input');
    const lista = dialogo.querySelector('.sucre-command-results');
    const vacio = dialogo.querySelector('.sucre-command-empty');
    let origen = null, siguiente = null;
    const opciones = [];

    function fila(titulo, extra, href, control) {
        const li = document.createElement('li');
        const item = document.createElement(href ? 'a' : 'button');
        if (href) item.href = href;
        else {
            item.type = 'button';
            item.addEventListener('click', () => {
                // Elegir el acceso visible en escritorio o móvil al ejecutar la acción.
                const candidatos = [...document.querySelectorAll(control)];
                siguiente = candidatos.find(el => el.getClientRects().length) || candidatos[0] || null;
                dialogo.close();
            });
        }
        item.textContent = titulo;
        item.className = 'sucre-command-item';
        if (href && href === (location.pathname.split('/').pop() || 'index.html')) item.setAttribute('aria-current', 'page');
        li.append(item); lista.append(li);
        opciones.push({li, item, titulo, extra});
    }
    acciones.forEach(a => fila(a.titulo, a.extra, null, a.selector));
    paginas.forEach(([titulo, href, extra]) => fila(titulo, extra, href, null));

    function filtrar() {
        const palabras = normalizar(entrada.value).split(/\s+/).filter(Boolean);
        for (const o of opciones) {
            const texto = normalizar(o.titulo + ' ' + o.item.textContent + ' ' + o.extra);
            o.li.hidden = !palabras.every(p => texto.includes(p));
        }
        vacio.hidden = opciones.some(o => !o.li.hidden);
        lista.scrollTop = 0;
    }
    const visibles = () => opciones.filter(o => !o.li.hidden).map(o => o.item);
    function abrir() {
        if (dialogo.open || document.querySelector('dialog[open], .cart-panel.active')) return;
        const desplegable = boton.closest('.account-menu');
        origen = desplegable?.open ? desplegable.querySelector('summary') : document.activeElement;
        if (desplegable) desplegable.open = false;
        entrada.value = '';
        filtrar();
        dialogo.showModal();
        entrada.focus();
    }

    boton.addEventListener('click', abrir);
    entrada.addEventListener('input', filtrar);
    dialogo.querySelector('.sucre-command-close').addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', e => {
        if (e.target !== dialogo) return;
        const r = dialogo.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialogo.close();
    });
    dialogo.addEventListener('close', () => {
        const accion = siguiente; siguiente = null;
        if (origen?.isConnected) origen.focus();
        origen = null;
        if (accion?.isConnected) accion.click();
    });
    dialogo.addEventListener('keydown', e => {
        if (e.isComposing) return;
        const items = visibles();
        const actual = document.activeElement;
        const indice = items.indexOf(actual);
        if (e.key === 'Enter' && actual === entrada && items.length) {
            e.preventDefault(); items[0].click();
        } else if (e.key === 'ArrowDown' && (actual === entrada || indice >= 0) && items.length) {
            e.preventDefault(); items[Math.min(indice + 1, items.length - 1)].focus();
        } else if (e.key === 'ArrowUp' && indice >= 0) {
            e.preventDefault(); (indice > 0 ? items[indice - 1] : entrada).focus();
        }
    });
    document.addEventListener('keydown', e => {
        if (e.defaultPrevented || e.isComposing || e.repeat || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'k') return;
        if (dialogo.open) { e.preventDefault(); dialogo.close(); return; }
        if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]') || document.querySelector('dialog[open], .cart-panel.active')) return;
        e.preventDefault(); abrir();
    });
})();

/* ==================================================
   REVISTA SUCRÉ — indicador de lectura por artículo.
   Calcula cuánto texto ha pasado por la ventana visible; no supone
   que alguien haya leído realmente ese texto ni registra hábitos.
   ================================================== */
(() => {
    if (!document.body.classList.contains('magazine-page')) return;
    const articulos = [];
    for (const detalle of document.querySelectorAll('.magazine-details')) {
        const cuerpo = detalle.querySelector('.magazine-body');
        if (!cuerpo || cuerpo.querySelector('.magazine-reading')) continue;
        const parrafos = [...cuerpo.querySelectorAll('p')];
        if (!parrafos.length) continue;

        const bloque = document.createElement('div');
        bloque.className = 'magazine-reading';
        const cabecera = document.createElement('div');
        cabecera.className = 'magazine-reading-heading';
        const titulo = document.createElement('span');
        titulo.textContent = 'Progreso de lectura';
        const porcentaje = document.createElement('span');
        porcentaje.className = 'magazine-reading-value';
        porcentaje.textContent = '0%';
        const barra = document.createElement('progress');
        barra.max = 100;
        barra.value = 0;
        barra.setAttribute('aria-label', 'Progreso de lectura');
        // El valor nativo se comunica sin avisos continuos al hacer scroll.
        cabecera.append(titulo, porcentaje);
        bloque.append(cabecera, barra);
        cuerpo.prepend(bloque);
        articulos.push({detalle, parrafos, barra, porcentaje, maximo: 0});
    }
    if (!articulos.length) return;

    function avance(inicio, fin, inferior) {
        const alto = fin - inicio;
        if (alto <= 0 || inferior <= inicio) return 0;
        return Math.max(0, Math.min(100, Math.round((inferior - inicio) / alto * 100)));
    }

    let pendiente = false;
    function actualizar() {
        pendiente = false;
        const cabecera = document.querySelector('.header');
        const rect = cabecera?.getBoundingClientRect();
        const superior = rect && rect.top <= 1 ? Math.max(0, rect.bottom) : 0;
        const inferior = window.innerHeight;
        if (inferior <= superior) return;
        for (const art of articulos) {
            if (!art.detalle.open) continue;
            const primero = art.parrafos[0].getBoundingClientRect();
            const ultimo = art.parrafos[art.parrafos.length - 1].getBoundingClientRect();
            // Si el artículo está completamente debajo de la ventana, no avanza.
            if (primero.top >= inferior || ultimo.bottom <= superior) continue;
            const valor = Math.max(art.maximo, avance(primero.top, ultimo.bottom, inferior));
            if (valor === art.maximo) continue;
            art.maximo = valor;
            art.barra.value = valor;
            art.porcentaje.textContent = valor + '%';
        }
    }
    function solicitar() {
        if (!pendiente) {
            pendiente = true;
            requestAnimationFrame(actualizar);
        }
    }
    for (const art of articulos) art.detalle.addEventListener('toggle', solicitar);
    window.addEventListener('scroll', solicitar, {passive: true});
    window.addEventListener('resize', solicitar);
    window.addEventListener('pageshow', solicitar);
    document.addEventListener('sucre-preferencias-actualizadas', solicitar);
    if ('ResizeObserver' in window) {
        const observador = new ResizeObserver(solicitar);
        for (const art of articulos) observador.observe(art.detalle);
    }
    solicitar();
})();

/* ==================================================
   CATÁLOGO — elegir entre cuadrícula y lista.
   Se reorganizan las mismas tarjetas mediante CSS: no se reconstruyen,
   ni se modifican sus identificadores, filtros, cantidades o eventos.
   ================================================== */
(() => {
    const pagina = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
    if (!['pasteles','cupcakes','eclairs','boulangerie','sorpresas','temporada','ediciones','complementos'].includes(pagina)) return;
    if (document.querySelector('.catalog-view-switch')) return;
    const grupos = [...document.querySelectorAll('.product-grid')].filter(g => g.querySelector('.product'));
    if (!grupos.length) return;

    const clave = 'sucreCherryVistaCatalogo';
    function leer() {
        try { return localStorage.getItem(clave) === 'list' ? 'list' : 'grid'; }
        catch { return 'grid'; }
    }

    const selector = document.createElement('div');
    selector.className = 'catalog-view-switch';
    selector.setAttribute('role', 'group');
    selector.setAttribute('aria-label', 'Vista del catálogo');
    selector.innerHTML = `
        <span class="catalog-view-label">Vista</span>
        <div class="catalog-view-options">
            <button type="button" data-view="grid" aria-pressed="true"><span aria-hidden="true" class="catalog-view-icon">▦</span><span>Cuadrícula</span></button>
            <button type="button" data-view="list" aria-pressed="false"><span aria-hidden="true" class="catalog-view-icon">☰</span><span>Lista</span></button>
        </div>
    `;

    const filtros = document.querySelector('.catalog-filter-controls');
    if (filtros) filtros.append(selector);
    else {
        // En ediciones especiales se conserva la división en colecciones.
        const barra = document.createElement('div');
        barra.className = 'catalog-view-bar';
        barra.append(selector);
        grupos[0].before(barra);
    }

    function aplicar(vista) {
        const lista = vista === 'list';
        for (const grupo of grupos) {
            if (lista) grupo.dataset.sucreCatalogView = 'list';
            else delete grupo.dataset.sucreCatalogView;
        }
        for (const boton of selector.querySelectorAll('button[data-view]')) {
            boton.setAttribute('aria-pressed', String(boton.dataset.view === (lista ? 'list' : 'grid')));
        }
    }

    selector.addEventListener('click', e => {
        const boton = e.target.closest('button[data-view]');
        if (!boton || !selector.contains(boton)) return;
        const vista = boton.dataset.view === 'list' ? 'list' : 'grid';
        // Si el navegador bloquea el almacenamiento, la vista cambia igualmente.
        try { localStorage.setItem(clave, vista); } catch {}
        aplicar(vista);
    });
    window.addEventListener('storage', e => {
        if (e.key === clave || e.key === null) aplicar(leer());
    });
    aplicar(leer());
})();

/* ==================================================
   ANUNCIOS TEMPORALES — editor local de demostración.
   Un anuncio por vez, con programación y cierre por sesión.
   ================================================== */
const sucreAnuncios = (() => {
    const clave = 'sucreCherryAnuncio';
    const destinos = {
        '': 'Sin enlace', 'carta.html': 'Nuestra carta',
        'pasteles.html': 'Pasteles', 'cupcakes.html': 'Cupcakes',
        'eclairs.html': 'Éclairs', 'boulangerie.html': 'Boulangerie',
        'sorpresas.html': 'Cajas sorpresa', 'temporada.html': 'De temporada',
        'ediciones.html': 'Ediciones especiales', 'contacto.html': 'Contacto'
    };
    function validar(a) {
        if (!a || typeof a !== 'object' || typeof a.titulo !== 'string' ||
            typeof a.mensaje !== 'string' || typeof a.enlace !== 'string' ||
            !Object.hasOwn(destinos, a.enlace) || typeof a.activo !== 'boolean') return null;
        const titulo = a.titulo.trim(), mensaje = a.mensaje.trim();
        if (!titulo || titulo.length > 70 || !mensaje || mensaje.length > 220) return null;
        const fechaValida = n => n === null || (Number.isSafeInteger(n) && n >= -62135596800000 && n <= 253402214400000);
        if (!fechaValida(a.inicio) || !fechaValida(a.fin) ||
            (a.inicio !== null && a.fin !== null && a.fin <= a.inicio)) return null;
        return { titulo, mensaje, enlace: a.enlace, inicio: a.inicio, fin: a.fin,
            activo: a.activo, revision: typeof a.revision === 'string' && a.revision ? a.revision.slice(0,100) : 'initial' };
    }
    function leer() {
        try { return validar(JSON.parse(localStorage.getItem(clave))); } catch { return null; }
    }
    function guardar(a) {
        const dato = validar(a);
        if (!dato) return false;
        try { localStorage.setItem(clave, JSON.stringify(dato)); return true; } catch { return false; }
    }
    function estado(a, ahora = Date.now()) {
        if (!a || !a.activo) return 'inactive';
        if (a.fin !== null && ahora >= a.fin) return 'expired';
        if (a.inicio !== null && ahora < a.inicio) return 'scheduled';
        return 'active';
    }
    return { clave, destinos, validar, leer, guardar, estado };
})();

(() => {
    const admin = document.querySelector('#admin-demo');
    const etiquetas = {
        inactive: 'Sin publicar', scheduled: 'Programado',
        expired: 'Finalizado', active: 'Publicado'
    };
    function rellenarBanner(root, a, vistaPrevia) {
        root.replaceChildren();
        const icono = document.createElement('span');
        icono.className = 'sucre-announcement-icon';
        icono.setAttribute('aria-hidden','true');
        icono.textContent = '✦';
        const cuerpo = document.createElement('div');
        cuerpo.className = 'sucre-announcement-copy';
        const titulo = document.createElement('strong');
        const mensaje = document.createElement('span');
        titulo.textContent = a.titulo;
        mensaje.textContent = a.mensaje;
        if (!vistaPrevia || a.titulo !== 'Título del anuncio') titulo.setAttribute('data-announcement-custom','');
        if (!vistaPrevia || a.mensaje !== 'Mensaje del anuncio') mensaje.setAttribute('data-announcement-custom','');
        cuerpo.append(titulo, mensaje);
        root.append(icono, cuerpo);
        if (a.enlace) {
            const enlace = document.createElement(vistaPrevia ? 'span' : 'a');
            enlace.className = 'sucre-announcement-link';
            enlace.textContent = sucreAnuncios.destinos[a.enlace] + ' ↗';
            if (!vistaPrevia) enlace.href = a.enlace;
            root.append(enlace);
        }
    }
    if (admin) {
        const seccion = document.createElement('section');
        seccion.className = 'admin-section announcement-editor';
        seccion.setAttribute('aria-labelledby','announcement-editor-title');
        seccion.innerHTML = `
            <div class="admin-section-heading">
                <div><h2 id="announcement-editor-title">Anuncios temporales</h2>
                <p>Publica un aviso en la tienda de demostración. Solo se guarda en este navegador.</p></div>
                <strong class="announcement-state" role="status"></strong>
            </div>
            <form class="announcement-form">
                <label for="announcement-title">Título del anuncio
                    <input id="announcement-title" required maxlength="70" placeholder="Novedad de temporada">
                </label>
                <label for="announcement-message">Mensaje del anuncio
                    <textarea id="announcement-message" required maxlength="220" rows="3" placeholder="Escribe un mensaje breve…"></textarea>
                </label>
                <div class="announcement-fields">
                    <label for="announcement-start">Inicio (opcional)
                        <input id="announcement-start" type="datetime-local">
                    </label>
                    <label for="announcement-end">Fin (opcional)
                        <input id="announcement-end" type="datetime-local">
                    </label>
                    <label for="announcement-link">Destino del anuncio
                        <select id="announcement-link"></select>
                    </label>
                </div>
                <p class="announcement-note">Las fechas usan la hora de este dispositivo. Sin inicio, se publica inmediatamente; sin fin, permanece activo.</p>
                <label class="announcement-enable"><input id="announcement-enabled" type="checkbox"><span>Publicar anuncio</span></label>
                <div class="announcement-preview">
                    <h3>Vista previa del anuncio</h3>
                    <div class="sucre-announcement announcement-preview-banner"></div>
                </div>
                <div class="announcement-actions">
                    <button class="button" type="submit">Guardar anuncio</button>
                    <button class="login-button" type="button" id="announcement-disable">Retirar anuncio</button>
                </div>
                <p role="status" class="admin-status announcement-feedback"></p>
            </form>`;
        const referencia = admin.querySelector('#admin-maintenance, .admin-analytics, .admin-intro');
        if (referencia) referencia.after(seccion); else admin.prepend(seccion);
        const form = seccion.querySelector('form');
        const $ = id => seccion.querySelector('#announcement-' + id);
        const titulo = $('title'), mensaje = $('message'), inicio = $('start'), fin = $('end'),
            enlace = $('link'), activo = $('enabled'), retirar = $('disable');
        const feedback = seccion.querySelector('.announcement-feedback');
        const estado = seccion.querySelector('.announcement-state');
        const preview = seccion.querySelector('.announcement-preview-banner');
        for (const [value, nombre] of Object.entries(sucreAnuncios.destinos)) {
            const opcion = document.createElement('option');
            opcion.value = value; opcion.textContent = nombre;
            enlace.append(opcion);
        }
        function fechaLocal(n) {
            if (n === null || n === undefined) return '';
            const d = new Date(n);
            return new Date(n - d.getTimezoneOffset()*60000).toISOString().slice(0,16);
        }
        function datos() {
            return { titulo: titulo.value, mensaje: mensaje.value, enlace: enlace.value,
                inicio: inicio.value ? new Date(inicio.value).getTime() : null,
                fin: fin.value ? new Date(fin.value).getTime() : null,
                activo: activo.checked, revision: String(Date.now()) };
        }
        function vista() {
            rellenarBanner(preview, { titulo: titulo.value.trim() || 'Título del anuncio',
                mensaje: mensaje.value.trim() || 'Mensaje del anuncio', enlace: enlace.value }, true);
        }
        function actualizarEstado() {
            const a = sucreAnuncios.leer();
            const e = sucreAnuncios.estado(a);
            if (estado.dataset.state !== e) {
                estado.dataset.state = e; estado.textContent = etiquetas[e];
            }
            retirar.disabled = !a?.activo;
        }
        function cargar() {
            const a = sucreAnuncios.leer();
            titulo.value = a?.titulo || ''; mensaje.value = a?.mensaje || '';
            inicio.value = fechaLocal(a?.inicio); fin.value = fechaLocal(a?.fin);
            enlace.value = a?.enlace || ''; activo.checked = a?.activo || false;
            vista(); actualizarEstado();
        }
        form.addEventListener('input', vista);
        form.addEventListener('submit', e => {
            e.preventDefault();
            const a = datos();
            if (!sucreAnuncios.validar(a)) {
                feedback.textContent = 'Revisa el título, el mensaje y las fechas. El fin debe ser posterior al inicio.';
                return;
            }
            if (!sucreAnuncios.guardar(a)) {
                feedback.textContent = 'No se pudo guardar el anuncio en este navegador.';
                return;
            }
            actualizarEstado(); feedback.textContent = 'Anuncio guardado.';
        });
        retirar.addEventListener('click', () => {
            const a = sucreAnuncios.leer();
            if (!a) return;
            if (!sucreAnuncios.guardar({ ...a, activo: false })) {
                feedback.textContent = 'No se pudo guardar el anuncio en este navegador.'; return;
            }
            activo.checked = false; actualizarEstado(); feedback.textContent = 'Anuncio retirado de la tienda.';
        });
        window.addEventListener('storage', e => {
            if (e.key === sucreAnuncios.clave || e.key === null) actualizarEstado();
        });
        setInterval(actualizarEstado, 1000);
        cargar();
        return;
    }

    // Colocar bajo el encabezado, sin hacerlo fijo ni alterar sus posiciones.
    const header = document.querySelector('body > .header, body > .carta-header');
    if (!header || document.body.matches('.admin-page,.receipt-page,.maintenance-page,.error-page')) return;
    const claveCierre = 'sucreCherryAnuncioCerrado';
    let cerrado = '', visible = null, revision = null;
    try { cerrado = sessionStorage.getItem(claveCierre) || ''; } catch {}
    function actualizar() {
        const a = sucreAnuncios.leer();
        const mostrar = sucreAnuncios.estado(a) === 'active' && a.revision !== cerrado;
        if (!mostrar) {
            visible?.remove(); visible = null; revision = null; return;
        }
        if (visible && revision === a.revision) return;
        if (!visible) {
            visible = document.createElement('aside');
            visible.className = 'sucre-announcement store-announcement';
            visible.setAttribute('aria-label','Aviso de la tienda');
            visible.setAttribute('aria-live','polite');
            header.after(visible);
        }
        revision = a.revision;
        rellenarBanner(visible, a, false);
        const cerrar = document.createElement('button');
        cerrar.type = 'button';
        cerrar.className = 'sucre-announcement-close';
        cerrar.setAttribute('aria-label','Cerrar anuncio');
        cerrar.textContent = '×';
        cerrar.addEventListener('click', () => {
            cerrado = a.revision;
            try { sessionStorage.setItem(claveCierre, cerrado); } catch {}
            actualizar();
            const destino = header.querySelector('a[href]');
            destino?.focus();
        });
        visible.append(cerrar);
    }
    window.addEventListener('storage', e => {
        if (e.key === sucreAnuncios.clave || e.key === null) actualizar();
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) actualizar(); });
    setInterval(actualizar, 1000);
    actualizar();
})();


// Inventario visible solo en productos con existencias configuradas.
(() => {
    const coleccion=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');
    document.querySelectorAll('.product-grid .product').forEach((tarjeta,i)=>{
        const id=tarjeta.dataset.searchKey||sucreCatalogo.claveTarjeta(tarjeta,coleccion,i);
        const n=sucreAdminCatalogo.existencia(id);
        const info=tarjeta.querySelector('.product-info');
        if(!info||!Number.isFinite(n)||sucreCatalogo.estado(id)!=='disponible')return;
        const linea=document.createElement('span');
        linea.className='inventory-card-count';
        if(n<=3)linea.dataset.level='low';
        const cantidad=document.createElement('strong'),unidad=document.createElement('span');
        cantidad.textContent=n;
        unidad.textContent=Number(tarjeta.dataset.unidadesBandeja||1)>1?'Bandejas disponibles':coleccion==='sorpresas'?'Cajas disponibles':'Unidades disponibles';
        linea.append(cantidad,unidad);
        const etiqueta=info.querySelector('.stock-label');
        if(etiqueta)etiqueta.after(linea);else info.prepend(linea);
    });
})();

/* ==================================================
   HISTORIAL DE MOVIMIENTOS — solo inventario de demostración
   No contiene información de clientes ni datos de pago.
   ================================================== */
(() => {
    const admin = document.querySelector('#admin-demo');
    if (!admin || admin.querySelector('#inventory-history')) return;
    const catalogo = admin.querySelector('#admin-products')?.closest('.admin-section');
    if (!catalogo) return;
    const nombres = {
        alta:'Inventario inicial', reposicion:'Reposición', ajuste:'Ajuste de existencias',
        sinlimite:'Límite retirado', restauracion:'Catálogo restaurado', venta:'Pedido simulado'
    };
    const categorias = {
        pasteles:'Pasteles', cupcakes:'Cupcakes', eclairs:'Éclairs', boulangerie:'Boulangerie',
        sorpresas:'Cajas sorpresa', temporada:'De temporada', ediciones:'Ediciones especiales', complementos:'Complementos'
    };
    const seccion = document.createElement('section');
    seccion.id = 'inventory-history';
    seccion.className = 'admin-section inventory-history';
    seccion.setAttribute('aria-labelledby','inventory-history-title');
    seccion.innerHTML = `
        <div class="admin-section-heading"><div>
            <h2 id="inventory-history-title">Historial de inventario</h2>
            <p>Últimos 200 cambios de existencias de este navegador. No incluye cambios anteriores a esta actualización.</p>
        </div></div>
        <div class="inventory-history-filters">
            <label for="inventory-history-kind">Tipo de movimiento
                <select id="inventory-history-kind"><option value="all">Todos los movimientos</option></select>
            </label>
            <label for="inventory-history-category">Colección
                <select id="inventory-history-category"><option value="all">Todas las colecciones</option></select>
            </label>
            <label for="inventory-history-search">Buscar movimientos
                <input id="inventory-history-search" type="search" placeholder="Buscar por producto…">
            </label>
        </div>
        <p class="inventory-history-empty" role="status"></p>
        <div class="inventory-history-results" aria-live="polite" aria-atomic="true"><span>Movimientos mostrados</span><span class="inventory-history-count"></span></div>
        <ul class="inventory-history-list"></ul>
        <button class="login-button inventory-history-more" type="button" hidden>Ver más movimientos</button>
    `;
    catalogo.after(seccion);
    const $ = sel => seccion.querySelector(sel);
    const tipo = $('#inventory-history-kind'), categoria = $('#inventory-history-category'),
        buscar = $('#inventory-history-search'), lista = $('.inventory-history-list'),
        vacio = $('.inventory-history-empty'), resultados = $('.inventory-history-results'),
        contador = $('.inventory-history-count'), mas = $('.inventory-history-more');
    function el(tag, texto, clase) {
        const nodo = document.createElement(tag);
        if (texto!==undefined) nodo.textContent = texto;
        if (clase) nodo.className=clase;
        return nodo;
    }
    for (const [id,nombre] of Object.entries(nombres)) {
        const option=el('option',nombre); option.value=id; tipo.append(option);
    }
    for (const [id,nombre] of Object.entries(categorias)) {
        const option=el('option',nombre); option.value=id; categoria.append(option);
    }
    const normalizar = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const unidades = id => id.startsWith('boulangerie-')?'Bandejas':id.startsWith('sorpresas-')?'Cajas':'Unidades';
    let limite = 20;
    const locale = () => ({es:'es-CL',fr:'fr-FR',en:'en-GB'})[document.documentElement.lang] || 'es-CL';
    function campo(dt,dd) {
        const grupo = el('div');
        grupo.append(el('dt',dt),el('dd',dd));
        return grupo;
    }
    function pintarMovimiento(m, formato) {
        const li=el('li',undefined,'inventory-history-item');
        const info=el('div',undefined,'inventory-history-product');
        const cat=m.producto.split('-')[0];
        info.append(el('small',categorias[cat]),el('strong',products[m.producto]));
        const fecha=el('time',formato.format(new Date(m.fecha)));
        fecha.dateTime=new Date(m.fecha).toISOString();
        info.append(fecha);
        const tipo=el('div',undefined,'inventory-history-kind');
        const insignia=el('span',nombres[m.tipo],'inventory-history-badge');
        insignia.dataset.kind=m.tipo; tipo.append(insignia);
        if (m.referencia) {
            const ref=el('small',undefined,'inventory-history-reference');
            ref.append(el('span','Referencia del pedido'),el('span','SC-'+m.referencia.toUpperCase()));
            tipo.append(ref);
        }
        const cambios=el('dl',undefined,'inventory-history-values');
        const valor=n=>n===null?'Sin límite':String(n);
        cambios.append(campo('Antes',valor(m.antes)),campo('Después',valor(m.despues)));
        if (m.antes!==null && m.despues!==null) {
            const diferencia=m.despues-m.antes;
            const grupo=campo('Variación',(diferencia>0?'+':diferencia<0?'−':'')+Math.abs(diferencia));
            grupo.dataset.delta=diferencia>0?'up':'down';
            cambios.append(grupo);
        }
        cambios.append(campo('Presentación',unidades(m.producto)));
        li.append(info,tipo,cambios);
        return li;
    }
    function filasFiltradas(todos) {
        const texto=normalizar(buscar.value.trim());
        return todos.filter(m=>(tipo.value==='all'||m.tipo===tipo.value)&&
            (categoria.value==='all'||m.producto.startsWith(categoria.value+'-'))&&
            normalizar(products[m.producto]+' '+m.producto+' '+m.referencia).includes(texto));
    }
    sucreCSV.control(seccion.querySelector('.inventory-history-filters'),'Exportar movimientos CSV',filtrado=>{
        const todos=sucreAdminCatalogo.movimientos();
        const filas=sucreCSV.movimientos(filtrado?filasFiltradas(todos):todos,nombres,categorias);
        return sucreCSV.descargar('movimientos',sucreCSV.columnasMovimientos,filas);
    });
    function render() {
        const todos=sucreAdminCatalogo.movimientos();
        const filas=filasFiltradas(todos);
        const parte=filas.slice(0,limite);
        const formato=new Intl.DateTimeFormat(locale(),{dateStyle:'medium',timeStyle:'short'});
        lista.replaceChildren(...parte.map(m=>pintarMovimiento(m,formato)));
        vacio.hidden=filas.length>0;
        vacio.textContent=todos.length?'No hay movimientos con estos filtros.':'No hay movimientos de inventario.';
        resultados.hidden=!filas.length;
        contador.textContent=parte.length+' / '+filas.length;
        mas.hidden=parte.length>=filas.length;
    }
    function filtrar(){limite=20;render();}
    tipo.addEventListener('change',filtrar);
    categoria.addEventListener('change',filtrar);
    buscar.addEventListener('input',filtrar);
    mas.addEventListener('click',()=>{
        const anterior=lista.children.length;
        limite+=20;render();
        if(mas.hidden && lista.children[anterior]) {
            lista.children[anterior].tabIndex=-1;
            lista.children[anterior].focus();
        }
    });
    document.addEventListener('sucre-inventario-movimientos',render);
    window.addEventListener('storage',e=>{if(e.key===sucreAdminCatalogo.clave||e.key===null)render();});
    window.addEventListener('pageshow',e=>{if(e.persisted)render();});
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    render();
})();

/* ==================================================
   COPIAS DE CONFIGURACIÓN — archivo JSON local, versión 1
   Solo campos conocidos. No exportar cuentas, sesiones,
   pedidos, reservas, carrito, tarjetas regalo ni saldos.
   ================================================== */
const sucreCopias = (() => {
    const tipo = 'sucre-cherry-config';
    const version = 1;
    const maxBytes = 512 * 1024;
    const grupos = {
        preferencias: ['sucreCherryPreferencias','sucreIdioma','sucreCherryVistaCatalogo'],
        catalogo: ['sucreCherryAdminCatalogo','sucreCherryVitrina'],
        anuncios: ['sucreCherryAnuncio']
    };
    const claves = Object.values(grupos).flat();
    const objeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);
    const soloClaves = (o, permitidas) => objeto(o) && Object.keys(o).every(k => permitidas.includes(k));
    const esFecha = n => Number.isSafeInteger(n) && Math.abs(n)<=8.64e15;
    const cantidades = n => n===null||sucreAdminCatalogo.cantidadValida(n);
    function validarPreferencias(v) {
        const booleanos = ['sonido','animaciones','contraste','enlaces'];
        const opciones = {tema:['dark','light'],decoracion:['auto','classic','christmas'],texto:['normal','grande','extra'],cursor:['system','cherry','elegant','pusheen']};
        if(!soloClaves(v,[...booleanos,...Object.keys(opciones)])) throw Error('preferences');
        const salida={};
        for(const b of booleanos) if(Object.hasOwn(v,b)) {
            if(typeof v[b]!=='boolean')throw Error('preferences'); salida[b]=v[b];
        }
        for(const [k,permitidas] of Object.entries(opciones)) if(Object.hasOwn(v,k)) {
            const valor = k==='cursor' && typeof v[k]==='boolean' ? (v[k]?'cherry':'system') : v[k];
            if(!permitidas.includes(valor))throw Error('preferences'); salida[k]=valor;
        }
        return salida;
    }
    function validarCatalogo(v) {
        if(!objeto(v))throw Error('catalog');
        const salida={};
        for(const [id,fila] of Object.entries(v)) {
            if(id==='__cambiosAdministrativos'){
                if(!Array.isArray(fila)||fila.length>sucreAdminCatalogo.maxCambios||!fila.every(sucreAdminCatalogo.cambioValido))throw Error('admin-history');
                salida[id]=fila.map(m=>({...m}));continue;
            }
            if(id==='__movimientosInventario') {
                if(!Array.isArray(fila)||fila.length>sucreAdminCatalogo.maxHistorial)throw Error('history');
                salida[id]=fila.map(m=>{
                    if(!soloClaves(m,['producto','tipo','fecha','antes','despues','referencia'])||
                        typeof m.producto!=='string'||!Object.hasOwn(products,m.producto)||!sucreAdminCatalogo.tipos.includes(m.tipo)||
                        !esFecha(m.fecha)||!cantidades(m.antes)||!cantidades(m.despues)||m.antes===m.despues||
                        typeof m.referencia!=='string'||!/^[a-z0-9-]{0,64}$/i.test(m.referencia))throw Error('history');
                    return {producto:m.producto,tipo:m.tipo,fecha:m.fecha,antes:m.antes,despues:m.despues,referencia:m.referencia};
                });
                continue;
            }
            if(!Object.hasOwn(products,id)||!soloClaves(fila,['precio','estado','cantidad','desde','hasta']))throw Error('catalog');
            const limpia={};
            if(Object.hasOwn(fila,'precio')) {
                if(!sucreAdminCatalogo.precioValido(fila.precio))throw Error('price'); limpia.precio=fila.precio;
            }
            if(Object.hasOwn(fila,'estado')) {
                if(!['disponible','agotado','temporal'].includes(fila.estado))throw Error('stock'); limpia.estado=fila.estado;
            }
            if(Object.hasOwn(fila,'cantidad')) {
                if(!sucreAdminCatalogo.cantidadValida(fila.cantidad))throw Error('quantity'); limpia.cantidad=fila.cantidad;
            }
            if(!sucreAdminCatalogo.fechasValidas(fila.desde??'',fila.hasta??''))throw Error('dates');
            if(Object.hasOwn(fila,'desde')&&typeof fila.desde!=='string'||Object.hasOwn(fila,'hasta')&&typeof fila.hasta!=='string')throw Error('dates');
            if(fila.desde)limpia.desde=fila.desde;
            if(fila.hasta)limpia.hasta=fila.hasta;
            salida[id]=limpia;
        }
        return salida;
    }
    function validarDato(clave,v) {
        if(v===null)return null;
        if(clave==='sucreIdioma') {
            if(!['es','fr','en'].includes(v))throw Error('language'); return v;
        }
        if(clave==='sucreCherryVistaCatalogo') {
            if(!['grid','list'].includes(v))throw Error('view'); return v;
        }
        if(clave==='sucreCherryPreferencias')return validarPreferencias(v);
        if(clave==='sucreCherryAdminCatalogo')return validarCatalogo(v);
        if(clave==='sucreCherryVitrina'){if(!sucreVitrina.validar(v))throw Error('featured');return [...v];}
        if(clave==='sucreCherryAnuncio') {
            if(!soloClaves(v,['titulo','mensaje','enlace','inicio','fin','activo','revision']))throw Error('announcement');
            const a=sucreAnuncios.validar(v);
            if(!a)throw Error('announcement');return a;
        }
        throw Error('key');
    }
    const esTexto = k => k==='sucreIdioma'||k==='sucreCherryVistaCatalogo';
    function validar(copia) {
        if(!soloClaves(copia,['formato','version','fecha','datos'])||copia.formato!==tipo||
            copia.version!==version||!esFecha(copia.fecha)||!soloClaves(copia.datos,claves)||
            !claves.every(k=>k==='sucreCherryVitrina'||Object.hasOwn(copia.datos,k)))throw Error('format');
        const datos={};
        for(const k of claves)datos[k]=validarDato(k,copia.datos[k]??null);
        return {formato:tipo,version,fecha:copia.fecha,datos};
    }
    function exportar() {
        const datos={};
        for(const k of claves) {
            const raw=localStorage.getItem(k);
            if(raw!==null&&raw.length>maxBytes)throw Error('size');
            datos[k]=raw===null?null:esTexto(k)?raw:JSON.parse(raw);
        }
        return validar({formato:tipo,version,fecha:Date.now(),datos});
    }
    function leerTexto(texto) {
        if(typeof texto!=='string'||texto.length>maxBytes)throw Error('size');
        return validar(JSON.parse(texto.replace(/^\uFEFF/,'')));
    }
    // Solo las claves seleccionadas: nunca usar localStorage.clear().
    function estadoActual() {
        return Object.fromEntries(claves.map(k=>[k,localStorage.getItem(k)]));
    }
    function importar(copia,seleccion,base) {
        let validada, antes;
        try {
            validada=validar(copia);
            if(!Array.isArray(seleccion)||!seleccion.length||seleccion.some(g=>!Object.hasOwn(grupos,g)))return 'invalid';
            antes=estadoActual();
        } catch { return 'invalid'; }
        const elegidas=[...new Set(seleccion.flatMap(g=>grupos[g]))];
        if(base&&elegidas.some(k=>antes[k]!==base[k]))return 'changed';
        const aplicadas=[];
        try {
            for(const k of elegidas) {
                const dato=validada.datos[k];
                const nuevo=dato===null?null:esTexto(k)?dato:JSON.stringify(dato);
                if(nuevo===antes[k])continue;
                if(localStorage.getItem(k)!==antes[k])throw Error('changed');
                if(nuevo===null)localStorage.removeItem(k);else localStorage.setItem(k,nuevo);
                aplicadas.push({k,nuevo});
            }
            return 'ok';
        } catch {
            let recuperado=true;
            for(const {k,nuevo} of aplicadas.reverse()) {
                try {
                    if(localStorage.getItem(k)!==nuevo) {recuperado=false;continue;}
                    if(antes[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,antes[k]);
                } catch {recuperado=false;}
            }
            return recuperado?'error':'partial';
        }
    }
    return {grupos,maxBytes,exportar,leerTexto,importar,estadoActual};
})();

(() => {
    const admin=document.querySelector('#admin-demo');
    if(!admin||admin.querySelector('#config-backup'))return;
    const seccion=document.createElement('section');
    seccion.id='config-backup';
    seccion.className='admin-section config-backup';
    seccion.setAttribute('aria-labelledby','config-backup-title');
    seccion.innerHTML=`
        <div class="admin-section-heading"><div>
            <h2 id="config-backup-title">Copias de seguridad</h2>
            <p>Guarda y recupera la configuración de la tienda en un archivo JSON local.</p>
        </div></div>
        <div class="backup-grid">
            <div class="backup-card">
                <h3>Exportar configuración</h3>
                <p>Incluye preferencias, idioma, vista del catálogo, precios, existencias, movimientos, historial de cambios, vitrina y anuncios.</p>
                <button class="button" type="button" id="backup-download">Descargar copia JSON</button>
                <p class="backup-export-status" role="status"></p>
            </div>
            <div class="backup-card">
                <h3>Importar configuración</h3>
                <p>Selecciona un archivo generado por Sucré Cherry. Puedes elegir qué apartados recuperar.</p>
                <label for="backup-file">Archivo de copia de seguridad
                    <input id="backup-file" type="file" accept=".json,application/json">
                </label>
                <p class="backup-import-status" role="status"></p>
            </div>
        </div>
        <p class="backup-privacy">No incluye cuentas, sesiones, pedidos, reservas, carritos, tarjetas de regalo ni saldos. El archivo no se envía a ningún servidor.</p>
        <div class="backup-preview" hidden>
            <h3>Vista previa de la copia</h3>
            <div class="backup-date"><span>Fecha de la copia</span><time></time></div>
            <fieldset class="backup-groups"><legend>Selecciona qué recuperar</legend>
                <label><input type="checkbox" value="preferencias" checked><span><strong>Preferencias y navegación</strong><small data-preview="preferencias"></small></span></label>
                <label><input type="checkbox" value="catalogo" checked><span><strong>Catálogo e inventario</strong><small data-preview="catalogo"></small></span></label>
                <label><input type="checkbox" value="anuncios" checked><span><strong>Anuncios temporales</strong><small data-preview="anuncios"></small></span></label>
            </fieldset>
            <p class="backup-warning">La restauración reemplaza los apartados seleccionados, incluido su historial de inventario. Si un apartado está vacío, volverá a sus valores predeterminados. Descarga primero una copia de tu configuración actual.</p>
            <div class="backup-actions">
                <button type="button" class="button backup-restore">Restaurar selección</button>
                <button type="button" class="login-button backup-cancel">Cancelar importación</button>
            </div>
        </div>`;
    admin.append(seccion);
    const $=sel=>seccion.querySelector(sel);
    const archivo=$('#backup-file'),preview=$('.backup-preview'),restaurar=$('.backup-restore'),
        cancelar=$('.backup-cancel'),estado=$('.backup-import-status'),expEstado=$('.backup-export-status');
    const checks=[...preview.querySelectorAll('input[type="checkbox"]')];
    let copia=null,base=null,lectura=0;
    const seleccion=()=>checks.filter(c=>c.checked).map(c=>c.value);
    function actualizarBoton(){restaurar.disabled=!copia||!seleccion().length;}
    checks.forEach(c=>c.addEventListener('change',actualizarBoton));
    function limpiar(){
        lectura++;copia=null;base=null;preview.hidden=true;archivo.value='';actualizarBoton();
    }
    cancelar.addEventListener('click',()=>{
        limpiar();estado.textContent='Importación cancelada.';archivo.focus();
    });
    $('#backup-download').addEventListener('click',()=>{
        try {
            const datos=sucreCopias.exportar();
            const contenido=JSON.stringify(datos,null,2);
            const blob=new Blob([contenido],{type:'application/json'});
            if(blob.size>sucreCopias.maxBytes)throw Error('size');
            const url=URL.createObjectURL(blob);
            const a=document.createElement('a');
            const hoy=new Date();
            const fecha=[hoy.getFullYear(),String(hoy.getMonth()+1).padStart(2,'0'),String(hoy.getDate()).padStart(2,'0')].join('-');
            a.href=url;a.download='sucre-cherry-config-'+fecha+'.json';
            document.body.append(a);a.click();a.remove();
            setTimeout(()=>URL.revokeObjectURL(url),1000);
            expEstado.textContent='Copia preparada para descargar.';
        }catch{expEstado.textContent='No se pudo exportar la configuración. Revisa el almacenamiento del navegador.';}
    });
    function mostrarFecha(){
        if(!copia)return;
        const time=preview.querySelector('time');
        time.dateTime=new Date(copia.fecha).toISOString();
        const locale=({es:'es-CL',fr:'fr-FR',en:'en-GB'})[document.documentElement.lang]||'es-CL';
        time.textContent=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short'}).format(new Date(copia.fecha));
    }
    function mostrar(){
        mostrarFecha();
        const d=copia.datos;
        const n=sucreCopias.grupos.preferencias.filter(k=>d[k]!==null).length;
        const catalogo=d.sucreCherryAdminCatalogo;
        const productos=catalogo?Object.keys(catalogo).filter(k=>Object.hasOwn(products,k)).length:0;
        const movimientos=catalogo?.__movimientosInventario?.length||0;
        function detalle(selector,pares){
            const nodo=preview.querySelector('[data-preview="'+selector+'"]');
            nodo.replaceChildren();
            pares.forEach(([valor,etiqueta],i)=>{
                if(i)nodo.append(document.createTextNode(' · '));
                const num=document.createElement('strong'),label=document.createElement('span');
                num.textContent=String(valor);label.textContent=etiqueta;
                nodo.append(num,document.createTextNode(' '),label);
            });
        }
        detalle('preferencias',[[n,'Apartados guardados']]);
        detalle('catalogo',[[productos,'Productos configurados'],[movimientos,'Movimientos de inventario'],[catalogo?.__cambiosAdministrativos?.length||0,'Cambios administrativos'],[d.sucreCherryVitrina?.length??sucreVitrina.inicial.length,'Creaciones destacadas']]);
        detalle('anuncios',[[d.sucreCherryAnuncio?1:0,'Anuncios guardados']]);
        checks.forEach(c=>c.checked=true);
        preview.hidden=false;actualizarBoton();
    }
    archivo.addEventListener('change',async()=>{
        const token=++lectura;
        copia=null;base=null;preview.hidden=true;actualizarBoton();
        const f=archivo.files?.[0];
        if(!f){estado.textContent='';return;}
        if(f.size>sucreCopias.maxBytes){estado.textContent='La copia supera el tamaño máximo de 512 KB.';return;}
        estado.textContent='Comprobando archivo…';
        try {
            const texto=await f.text();
            if(token!==lectura)return;
            copia=sucreCopias.leerTexto(texto);
            base=sucreCopias.estadoActual();
            mostrar();
            estado.textContent='Archivo válido. Revisa la selección antes de restaurar.';
        }catch{
            if(token!==lectura)return;
            copia=null;base=null;preview.hidden=true;actualizarBoton();
            estado.textContent='Archivo no válido o incompatible. No se modificó ningún dato.';
        }
    });
    restaurar.addEventListener('click',()=>{
        if(!copia||!seleccion().length)return;
        const resultado=sucreCopias.importar(copia,seleccion(),base);
        if(resultado==='ok'){
            limpiar();estado.textContent='Configuración restaurada. Recargando la página…';
            archivo.disabled=true;$('#backup-download').disabled=true;
            setTimeout(()=>location.reload(),900);
        }else if(resultado==='changed'){
            limpiar();estado.textContent='La configuración cambió desde la vista previa. Selecciona el archivo otra vez.';
        }else if(resultado==='partial'){
            limpiar();estado.textContent='No se pudo revertir toda la importación. Recarga y revisa la configuración.';
        }else{
            estado.textContent='No se pudo importar. Se conservaron los valores anteriores.';
        }
    });
    new MutationObserver(mostrarFecha).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();


/* NAVEGACIÓN COMPARTIDA — grupos de páginas públicas. */
const sucreNavegacion = {
    "colecciones": {
        "titulo": "Colecciones",
        "enlaces": [
            [
                "pasteles.html",
                "Pasteles"
            ],
            [
                "cupcakes.html",
                "Cupcakes"
            ],
            [
                "eclairs.html",
                "Éclairs"
            ],
            [
                "boulangerie.html",
                "Boulangerie"
            ],
            [
                "sorpresas.html",
                "Cajas sorpresa"
            ],
            [
                "temporada.html",
                "De temporada"
            ],
            [
                "colecciones.html",
                "Colecciones especiales"
            ],
            [
                "ediciones.html",
                "Ediciones especiales"
            ],
            [
                "comparador.html",
                "Comparador"
            ],
            [
                "recomendador.html",
                "Recomendaciones"
            ]
        ]
    },
    "experiencias": {
        "titulo": "Experiencias",
        "enlaces": [
            [
                "personalizar.html",
                "Personaliza tu pastel"
            ],
            [
                "bandejas.html",
                "Bandejas personalizadas"
            ],
            [
                "complementos.html",
                "Complementos"
            ],
            [
                "reservas.html",
                "Reservar mesa"
            ],
            [
                "regalos.html",
                "Tarjetas de regalo"
            ]
        ]
    },
    "universo": {
        "titulo": "Universo Sucré",
        "enlaces": [
            [
                "revista.html",
                "Revista Sucré"
            ],
            [
                "recetario.html",
                "Recetario Sucré"
            ],
            [
                "galeria.html",
                "Galería"
            ],
            [
                "filosofia.html",
                "Nuestra filosofía"
            ],
            [
                "calendario.html",
                "Calendario de eventos"
            ],
            [
                "index.html#fundadores",
                "Fundadores"
            ],
            [
                "index.html#resenas",
                "Reseñas"
            ]
        ]
    },
    "cuenta": {
        "titulo": "Tu cuenta",
        "enlaces": [
            [
                "perfil.html",
                "Mi perfil"
            ],
            [
                "perfil.html#favoritos",
                "Mis favoritos"
            ],
            [
                "listas.html",
                "Listas de deseos"
            ],
            [
                "perfil.html#pedidos",
                "Mis pedidos"
            ],
            [
                "club.html",
                "Club Sucré"
            ],
            [
                "pedido.html",
                "Tu pedido"
            ],
            [
                "iniciar-sesion.html",
                "Iniciar sesión"
            ],
            [
                "registrarse.html",
                "Registrarse"
            ]
        ]
    },
    "ayuda": {
        "titulo": "Ayuda",
        "enlaces": [
            [
                "carta.html",
                "Nuestra carta"
            ],
            [
                "contacto.html",
                "Contacto"
            ],
            [
                "preguntas.html",
                "Preguntas frecuentes"
            ],
            [
                "mapa.html",
                "Mapa del sitio"
            ]
        ]
    }
};

(() => {
    const pagina=location.pathname.split('/').pop()||'index.html';
    const rutaActual=pagina+location.hash;
    const esActual=ruta=>ruta===rutaActual||(!location.hash&&ruta===pagina);
    const crear=(tag,clase,texto)=>{
        const el=document.createElement(tag);
        if(clase)el.className=clase;
        if(texto)el.textContent=texto;
        return el;
    };
    function enlace(ruta,nombre,existente) {
        const a=existente||crear('a','',nombre);
        a.setAttribute('href',ruta);
        if(esActual(ruta)||(!ruta.includes('#')&&ruta===pagina&&!Object.values(sucreNavegacion).some(g=>g.enlaces.some(([r])=>r===rutaActual&&r.includes('#')))))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
        return a;
    }

    // En la carta se mantiene su encabezado especial (Inicio y Contacto).
    const nav=document.querySelector('.header #menu');
    if(nav&&!nav.classList.contains('sucre-nav-grouped')) {
        const anteriores=[...nav.querySelectorAll('a[href]')];
        const usados=new Set();
        function obtener(ruta,nombre){
            const a=anteriores.find(a=>a.getAttribute('href')===ruta&&!usados.has(a));
            if(a)usados.add(a);
            return enlace(ruta,nombre,a);
        }
        const grupos=[];
        function grupo(id) {
            const {titulo,enlaces}=sucreNavegacion[id];
            const d=crear('details','sucre-nav-dropdown');
            d.dataset.navGroup=id;
            const summary=crear('summary','sucre-nav-summary');
            summary.append(crear('span','',titulo));
            const flecha=crear('span','sucre-nav-chevron');
            flecha.setAttribute('aria-hidden','true');summary.append(flecha);
            const panel=crear('div','sucre-nav-list');
            for(const [ruta,nombre] of enlaces)panel.append(obtener(ruta,nombre));
            if(enlaces.some(([ruta])=>ruta===pagina||esActual(ruta))) d.dataset.current='true';
            d.append(summary,panel);
            grupos.push(d);
            summary.addEventListener('click',()=>{
                if(!d.open)grupos.forEach(g=>{if(g!==d)g.open=false;});
            });
            return d;
        }
        const inicio=obtener('index.html','Inicio');
        const colecciones=grupo('colecciones');
        const carta=obtener('carta.html','Nuestra carta');
        const experiencias=grupo('experiencias');
        const universo=grupo('universo');
        const accesoMapa=obtener('mapa.html','Mapa del sitio');
        accesoMapa.classList.add('sucre-nav-map-link');
        universo.querySelector('.sucre-nav-list').append(accesoMapa);
        if(pagina==='mapa.html')universo.dataset.current='true';
        const contacto=obtener('contacto.html','Contacto');
        const restantes=anteriores.filter(a=>!usados.has(a)&&!['index.html','carta.html','contacto.html',
            ...Object.values(sucreNavegacion).flatMap(g=>g.enlaces.map(e=>e[0]))].includes(a.getAttribute('href')));
        // Los enlaces nuevos que el usuario hubiera añadido manualmente no se pierden.
        if(restantes.length) universo.querySelector('.sucre-nav-list').append(...restantes);
        const controles=[...nav.children].filter(el=>!el.matches('a,details'));
        nav.replaceChildren(inicio,colecciones,carta,experiencias,universo,contacto,...controles);
        nav.classList.add('sucre-nav-grouped');
        function cerrar(){grupos.forEach(g=>g.open=false);}
        document.addEventListener('click',e=>{if(!nav.contains(e.target))cerrar();});
        // Escape cierra primero el submenú; una segunda pulsación cierra el menú móvil.
        nav.addEventListener('keydown',e=>{
            if(e.key!=='Escape')return;
            const abierto=grupos.find(g=>g.open);
            if(!abierto)return;
            e.preventDefault();e.stopPropagation();abierto.open=false;
            abierto.querySelector('summary').focus();
        },true);
        nav.addEventListener('click',e=>{if(e.target.closest('a'))cerrar();});
        document.querySelector('.menu-toggle')?.addEventListener('click',cerrar);
        document.addEventListener('sucre-mostrar-producto',cerrar);
        window.matchMedia('(min-width: 1201px)').addEventListener('change',cerrar);
    }

    // Reutilizar los enlaces del pie: conservar rutas originales y acciones existentes.
    const footer=document.querySelector('.footer-grid');
    if(footer&&!footer.classList.contains('sucre-footer-organized')){
        const secciones=[...footer.children].filter(g=>!g.classList.contains('footer-brand'));
        const originales=secciones.flatMap(g=>[...g.querySelectorAll('a[href]')]);
        // Recuperación se mantiene en Iniciar sesión; administración queda en Mi cuenta.
        originales.filter(a=>['recuperacion.html','admin.html'].includes(a.getAttribute('href'))).forEach(a=>a.remove());
        const grupos=[];
        for(const [id,grupo] of Object.entries(sucreNavegacion)){
            const g=crear('div','sucre-footer-group');
            g.dataset.footerGroup=id;
            g.append(crear('h3','',grupo.titulo));
            for(const [ruta,nombre] of grupo.enlaces){
                const coincidencias=originales.filter(a=>a.getAttribute('href')===ruta);
                const existente=coincidencias.shift();
                coincidencias.forEach(a=>a.remove());
                g.append(enlace(ruta,nombre,existente));
            }
            grupos.push(g);
        }
        for(const g of secciones) {
            // Solo retirar grupos que ya no tienen contenido aparte de su título.
            if(g.querySelector('h3')&&[...g.children].every(el=>el.matches('h3'))&&
                [...g.childNodes].every(n=>n.nodeType!==Node.TEXT_NODE||!n.textContent.trim()))g.remove();
        }
        footer.append(...grupos);
        footer.classList.add('sucre-footer-organized');
    }else if(!footer){
        const pie=document.querySelector('.footer-bottom');
        if(pie&&!pie.querySelector('a[href="mapa.html"]'))pie.append(enlace('mapa.html','Mapa del sitio'));
    }

    // Favoritos y pedidos son secciones reales de perfil.html, no páginas nuevas.
    const cuenta=document.querySelector('.account-organized .account-navigation');
    if(cuenta&&sucrePerfil.activo()){
        for(const [ruta,nombre] of [['perfil.html#favoritos','Mis favoritos'],['perfil.html#pedidos','Mis pedidos']]){
            if(!cuenta.querySelector('a[href="'+ruta+'"]')){
                const a=enlace(ruta,nombre);
                a.className='account-nav-row';
                cuenta.append(a);
            }
        }
    }
    // El mapa también es accesible con el selector global Ctrl+K y el footer.
    const mapa=document.querySelector('.sucre-sitemap');
    if(mapa){
        mapa.querySelectorAll('a[href]').forEach(a=>{
            if(esActual(a.getAttribute('href')))a.setAttribute('aria-current','page');
        });
    }
})();

/* ==================================================
   VITRINA DE INICIO — selección editorial local
   El catálogo sigue siendo la fuente de imágenes, precios y existencias.
   ================================================== */
const sucreVitrina = (() => {
    const clave='sucreCherryVitrina';
    const limite=6;
    const inicial=['pasteles-1','cupcakes-3','eclairs-4'];
    const categorias={pasteles:'Pasteles',cupcakes:'Cupcakes',eclairs:'Éclairs',boulangerie:'Boulangerie',sorpresas:'Cajas sorpresa',temporada:'De temporada',ediciones:'Ediciones especiales'};
    const elegible=id=>typeof id==='string'&&Object.hasOwn(products,id)&&Object.hasOwn(categorias,id.split('-')[0]);
    const validar=v=>Array.isArray(v)&&v.length<=limite&&new Set(v).size===v.length&&v.every(elegible);
    function leer(){
        try{const v=JSON.parse(localStorage.getItem(clave));if(validar(v))return v;}catch{}
        return [...inicial];
    }
    function guardar(v){
        if(!validar(v))return false;
        try{localStorage.setItem(clave,JSON.stringify(v));}
        catch{return false;}
        document.dispatchEvent(new Event('sucre-vitrina-cambio'));return true;
    }
    const visibles=(ids=leer())=>ids.filter(id=>sucreCatalogo.estado(id)==='disponible');
    return {clave,limite,inicial,categorias,elegible,validar,leer,guardar,visibles};
})();

(() => {
    const pagina=location.pathname.split('/').pop()||'index.html';
    const admin=document.querySelector('#admin-demo');
    const ancla=pagina==='index.html'?document.querySelector('#coleccion'):null;
    if(!admin&&!ancla)return;
    const el=(tag,clase,contenido)=>{
        const nodo=document.createElement(tag);
        if(clase)nodo.className=clase;
        if(contenido!==undefined)nodo.textContent=contenido;
        return nodo;
    };
    const cache=new Map();
    const base=new URL('.',location.href);
    const categoria=id=>id.split('-')[0];
    function rutaFoto(src,pagina){
        if(!src)return '';
        try{
            const u=new URL(src,pagina),carpeta=new URL('img/',base);
            return u.origin===base.origin&&u.pathname.startsWith(carpeta.pathname)&&!u.search&&!u.hash&&/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(u.pathname)?u.href:'';
        }catch{return '';}
    }
    async function cargar(cat){
        if(!cache.has(cat)){
            cache.set(cat,(async()=>{
                const resultados=new Map(),ruta=new URL(cat+'.html',base);
                try{
                    const html=await sucreCarga.texto(ruta);
                    const plantilla=el('template');plantilla.innerHTML=html;
                    [...plantilla.content.querySelectorAll('.product-grid .product')].forEach((tarjeta,i)=>{
                        const id=sucreCatalogo.claveTarjeta(tarjeta,cat,i);
                        if(!sucreVitrina.elegible(id))return;
                        resultados.set(id,{
                            nombre:tarjeta.querySelector('h3')?.textContent.trim()||products[id],
                            foto:rutaFoto(tarjeta.querySelector('.product-visual img[src]')?.getAttribute('src'),ruta),
                            precio:sucreCatalogo.precio(tarjeta.querySelector('.price')?.textContent)
                        });
                    });
                }catch{cache.delete(cat);}
                return resultados;
            })());
        }
        return cache.get(cat);
    }
    function tarjeta(id,datos){
        const cat=categoria(id),d=datos.get(cat)?.get(id)||{};
        const nombre=d.nombre||products[id];
        const card=el('article','vitrina-card');
        if(d.foto){
            const visual=el('a','vitrina-foto');visual.href=sucreComparador.enlace(id);
            visual.setAttribute('aria-label',nombre);
            const img=el('img');img.alt=nombre;img.loading='lazy';img.decoding='async';
            img.addEventListener('error',()=>visual.remove(),{once:true});
            img.src=d.foto;visual.append(img);card.append(visual);
        }
        const info=el('div','vitrina-info');
        const titulo=el('h3','',nombre);
        const precio=sucreAdminCatalogo.leer()[id]?.precio??d.precio;
        info.append(el('p','vitrina-categoria',sucreVitrina.categorias[cat]),titulo);
        if(Number.isSafeInteger(precio))info.append(el('p','vitrina-precio',sucreFormatoCLP.format(precio)));
        const enlace=el('a','login-button','Ver producto ↗');
        enlace.href=sucreComparador.enlace(id);
        info.append(enlace);card.append(info);
        return card;
    }
    let seccion,grid,preview;
    if(ancla){
        seccion=el('section','vitrina-section');seccion.id='vitrina-destacada';
        seccion.setAttribute('aria-labelledby','vitrina-title');seccion.hidden=true;
        const titulo=el('h2','','Creaciones destacadas');titulo.id='vitrina-title';
        grid=el('div','vitrina-grid');seccion.append(titulo,grid);ancla.after(seccion);
    }
    if(admin){
        const panel=el('section','admin-section vitrina-editor');panel.id='admin-vitrina';
        panel.setAttribute('aria-labelledby','admin-vitrina-title');
        panel.innerHTML='<div class="admin-section-heading"><div><h2 id="admin-vitrina-title">Vitrina de inicio</h2><p>Elige hasta seis creaciones para destacar en la portada. Las agotadas o fuera de temporada se ocultan automáticamente.</p></div><a href="index.html#vitrina-destacada" class="login-button">Ver portada ↗</a></div><form class="vitrina-add"><label for="vitrina-product">Añadir un producto<select id="vitrina-product" required></select></label><button type="submit" class="button">Añadir a la vitrina</button></form><p class="vitrina-count"></p><ol class="vitrina-list"></ol><div class="vitrina-actions"><button class="login-button" type="button" data-vitrina-reset>Restaurar selección inicial</button></div><p class="admin-status" role="status"></p><h3 class="vitrina-preview-title">Vista previa de la portada</h3><p class="vitrina-preview-empty">La vitrina no se mostrará mientras no haya productos disponibles.</p><div class="vitrina-grid"></div>';
        admin.append(panel);
        const form=panel.querySelector('form'),select=panel.querySelector('select'),lista=panel.querySelector('ol'),aviso=panel.querySelector('[role="status"]');
        const agregar=form.querySelector('button');preview=panel.querySelector('.vitrina-grid');
        function renderEditor(){
            const ids=sucreVitrina.leer(),previo=select.value;
            select.replaceChildren(new Option('Selecciona un producto',''));
            for(const [cat,nombre] of Object.entries(sucreVitrina.categorias)){
                const group=el('optgroup');group.label=nombre;
                for(const [id,titulo] of Object.entries(products)){
                    if(categoria(id)!==cat||ids.includes(id))continue;
                    group.append(new Option(titulo,id));
                }
                if(group.children.length)select.append(group);
            }
            if([...select.options].some(o=>o.value===previo))select.value=previo;
            select.disabled=ids.length>=sucreVitrina.limite;agregar.disabled=select.disabled;
            panel.querySelector('.vitrina-count').textContent=ids.length+' / '+sucreVitrina.limite;
            lista.replaceChildren();
            ids.forEach((id,i)=>{
                const fila=el('li','vitrina-row');fila.dataset.id=id;
                const datos=el('div','vitrina-row-name');
                datos.append(el('strong','',products[id]),el('small','',sucreVitrina.categorias[categoria(id)]));
                const estado=sucreCatalogo.estado(id);
                const etiqueta=el('span','vitrina-state',estado==='disponible'?'Visible en la portada':sucreCatalogo.etiquetas[estado]);
                etiqueta.dataset.state=estado;datos.append(etiqueta);
                const botones=el('div','vitrina-row-controls');
                for(const [accion,texto,aria,disabled] of [['up','↑','Subir',i===0],['down','↓','Bajar',i===ids.length-1],['remove','×','Quitar',false]]){
                    const boton=el('button','login-button',texto);boton.type='button';boton.dataset.action=accion;boton.disabled=disabled;
                    boton.setAttribute('aria-label',aria+' '+products[id]);botones.append(boton);
                }
                fila.append(datos,botones);lista.append(fila);
            });
            panel.querySelector('.vitrina-preview-empty').hidden=sucreVitrina.visibles(ids).length>0;
        }
        function guardar(ids){
            const ok=sucreVitrina.guardar(ids);
            aviso.textContent=ok?'Vitrina actualizada.':'No se pudieron guardar los cambios.';return ok;
        }
        form.addEventListener('submit',e=>{
            e.preventDefault();const ids=sucreVitrina.leer();
            if(!sucreVitrina.elegible(select.value)||ids.includes(select.value)||ids.length>=sucreVitrina.limite)return;
            if(guardar([...ids,select.value]))select.focus();
        });
        lista.addEventListener('click',e=>{
            const boton=e.target.closest('button[data-action]');if(!boton||boton.disabled)return;
            const id=boton.closest('li').dataset.id,ids=sucreVitrina.leer(),i=ids.indexOf(id);
            if(i<0)return;
            const accion=boton.dataset.action;
            if(accion==='remove')ids.splice(i,1);
            else{const j=i+(accion==='up'?-1:1);if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];}
            if(guardar(ids)){
                const fila=[...lista.children].find(n=>n.dataset.id===id);
                (fila?.querySelector('button[data-action="'+accion+'"]:not(:disabled)')||fila?.querySelector('button:not(:disabled)')||select).focus();
            }
        });
        panel.querySelector('[data-vitrina-reset]').addEventListener('click',()=>guardar([...sucreVitrina.inicial]));
        document.addEventListener('sucre-vitrina-cambio',renderEditor);
        document.addEventListener('sucre-temporada-cambio',renderEditor);
        window.addEventListener('storage',e=>{if(e.key===null||[sucreVitrina.clave,sucreAdminCatalogo.clave].includes(e.key))renderEditor();});
        admin.addEventListener('submit',e=>{if(e.target.matches('.admin-product-row'))renderEditor();});
        admin.addEventListener('click',e=>{if(e.target.closest('#admin-reset-yes'))renderEditor();});
        renderEditor();
    }
    const destino=grid||preview;
    let revision=0;
    async function actualizar(){
        const token=++revision,ids=sucreVitrina.visibles();
        if(seccion)seccion.hidden=!ids.length;
        destino.replaceChildren(...ids.map(id=>tarjeta(id,new Map())));if(!ids.length){sucreCarga.marcar(null,false,destino);return;}
        sucreCarga.marcar(null,true,destino);
        const datos=new Map(await Promise.all([...new Set(ids.map(categoria))].map(async c=>[c,await cargar(c)])));
        if(token!==revision)return;
        sucreCarga.marcar(null,false,destino);
        const actuales=sucreVitrina.visibles();
        if(JSON.stringify(ids)!==JSON.stringify(actuales)){actualizar();return;}
        destino.replaceChildren(...ids.map(id=>tarjeta(id,datos)));
    }
    document.addEventListener('sucre-vitrina-cambio',actualizar);
    document.addEventListener('sucre-temporada-cambio',actualizar);
    document.addEventListener('sucre-inventario-movimientos',actualizar);
    window.addEventListener('storage',e=>{if(e.key===null||[sucreVitrina.clave,sucreAdminCatalogo.clave].includes(e.key))actualizar();});
    window.addEventListener('pageshow',e=>{if(e.persisted)actualizar();});
    if(admin){
        admin.addEventListener('submit',e=>{if(e.target.matches('.admin-product-row'))actualizar();});
        admin.addEventListener('click',e=>{if(e.target.closest('#admin-reset-yes'))actualizar();});
    }
    actualizar();
})();

/* ==================================================
   HISTORIAL DE CAMBIOS — precios, disponibilidad y temporadas
   Registro académico local; las existencias tienen su propio historial.
   ================================================== */
(() => {
    const admin=document.querySelector('#admin-demo');
    if(!admin||admin.querySelector('#admin-change-history'))return;
    const seccion=document.createElement('section');
    seccion.id='admin-change-history';
    seccion.className='admin-section admin-change-history';
    seccion.setAttribute('aria-labelledby','admin-change-title');
    seccion.innerHTML=`
        <div class="admin-section-heading"><div>
            <h2 id="admin-change-title">Historial de cambios</h2>
            <p>Últimos 300 cambios de precios, disponibilidad y fechas de temporada. Solo se registran cambios a partir de esta actualización.</p>
        </div><a class="login-button" href="#admin-view-inventory">Ver movimientos de inventario ↗</a></div>
        <div class="inventory-history-filters">
            <label for="admin-change-type">Campo modificado<select id="admin-change-type"><option value="all">Todos los campos</option></select></label>
            <label for="admin-change-origin">Origen<select id="admin-change-origin"><option value="all">Todos los cambios</option><option value="manual">Edición manual</option><option value="restauracion">Restauración del catálogo</option></select></label>
            <label for="admin-change-search">Buscar cambios<input id="admin-change-search" type="search" placeholder="Buscar por producto…"></label>
        </div>
        <p class="admin-change-empty" role="status"></p>
        <div class="admin-change-count" aria-live="polite"></div>
        <ul class="admin-change-list"></ul>
        <button class="login-button admin-change-more" type="button" hidden>Ver más cambios</button>
        <p class="admin-change-note">El historial se guarda en este navegador y se incluye en las copias de configuración. No es un registro de auditoría de seguridad ni registra ventas.</p>`;
    admin.append(seccion);
    const $=s=>seccion.querySelector(s);
    const tipo=$('#admin-change-type'),origen=$('#admin-change-origin'),buscar=$('#admin-change-search'),lista=$('.admin-change-list'),mas=$('.admin-change-more');
    const campos={precio:'Precio',estado:'Disponibilidad',desde:'Disponible desde',hasta:'Disponible hasta (inclusive)'};
    const origenes={manual:'Edición manual',restauracion:'Restauración del catálogo'};
    const el=(tag,clase,t)=>{const n=document.createElement(tag);if(clase)n.className=clase;if(t!==undefined)n.textContent=t;return n;};
    for(const [id,label] of Object.entries(campos))tipo.append(new Option(label,id));
    const normalizar=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const locale=()=>({es:'es-CL',fr:'fr-FR',en:'en-GB'})[document.documentElement.lang]||'es-CL';
    function valor(campo,v){
        if(campo==='precio')return v===null?'Precio original del catálogo':sucreFormatoCLP.format(v);
        if(campo==='estado')return sucreCatalogo.etiquetas[v]||'Disponible';
        if(v===null)return 'Sin fecha';
        const [y,m,d]=v.split('-');return d+'/'+m+'/'+y;
    }
    function filtrar(todos){
        const q=normalizar(buscar.value.trim());
        return todos.filter(m=>(tipo.value==='all'||m.campo===tipo.value)&&(origen.value==='all'||m.origen===origen.value)&&normalizar(products[m.producto]+' '+m.producto).includes(q));
    }
    function tarjeta(m,fmt){
        const li=el('li','admin-change-row');
        const info=el('div','admin-change-product');
        const tiempo=el('time','',fmt.format(new Date(m.fecha)));
        tiempo.dateTime=new Date(m.fecha).toISOString();
        info.append(el('strong','',products[m.producto]),tiempo,el('small','',origenes[m.origen]));
        const detalle=el('div','admin-change-detail');
        detalle.append(el('span','admin-change-field',campos[m.campo]));
        const dl=el('dl','admin-change-values');
        for(const [titulo,v] of [['Antes',m.antes],['Después',m.despues]]){
            const grupo=el('div');grupo.append(el('dt','',titulo),el('dd','',valor(m.campo,v)));dl.append(grupo);
        }
        detalle.append(dl);
        if(m.campo==='precio'&&m.antes!==null&&m.despues!==null){
            const n=m.despues-m.antes;
            const delta=el('span','admin-change-delta',(n>0?'+':'−')+sucreFormatoCLP.format(Math.abs(n)));
            delta.dataset.direction=n>0?'up':'down';detalle.append(delta);
        }
        li.append(info,detalle);return li;
    }
    let limite=20;
    function render(){
        const todos=sucreAdminCatalogo.cambios(),filas=filtrar(todos),parte=filas.slice(0,limite);
        const fmt=new Intl.DateTimeFormat(locale(),{dateStyle:'medium',timeStyle:'short'});
        lista.replaceChildren(...parte.map(m=>tarjeta(m,fmt)));
        $('.admin-change-empty').hidden=filas.length>0;
        $('.admin-change-empty').textContent=todos.length?'No hay cambios con estos filtros.':'Todavía no hay cambios registrados.';
        $('.admin-change-count').textContent=filas.length?parte.length+' / '+filas.length:'';
        mas.hidden=parte.length>=filas.length;
    }
    const refrescar=()=>{limite=20;render();};
    tipo.addEventListener('change',refrescar);origen.addEventListener('change',refrescar);buscar.addEventListener('input',refrescar);
    mas.addEventListener('click',()=>{limite+=20;render();});
    document.addEventListener('sucre-admin-cambios',refrescar);
    window.addEventListener('storage',e=>{if(e.key===null||e.key===sucreAdminCatalogo.clave)refrescar();});
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    sucreCSV.control(seccion.querySelector('.inventory-history-filters'),'Exportar cambios CSV',filtrado=>{
        const todos=sucreAdminCatalogo.cambios(),filas=filtrado?filtrar(todos):todos;
        return sucreCSV.descargar('cambios-administrativos',['Fecha y hora (UTC)','ID del producto','Producto','Campo','Origen','Antes','Después'],filas.map(m=>[new Date(m.fecha).toISOString(),m.producto,products[m.producto],campos[m.campo],origenes[m.origen],m.campo==='precio'&&m.antes!==null?m.antes:valor(m.campo,m.antes),m.campo==='precio'&&m.despues!==null?m.despues:valor(m.campo,m.despues)]));
    });
    render();
})();

/* Bandeja de contacto de demostración — no contiene cuentas ni datos de pago. */
(() => {
    const admin=document.querySelector('#admin-demo');
    if(!admin||admin.querySelector('#admin-contact-inbox'))return;
    const panel=document.createElement('section');panel.id='admin-contact-inbox';panel.className='admin-section contact-inbox';
    panel.setAttribute('aria-labelledby','inbox-title');
    panel.innerHTML=`
        <div class="admin-section-heading"><div><h2 id="inbox-title">Bandeja de contacto</h2><p>Revisa las sugerencias y consultas simuladas guardadas en este navegador.</p></div><a href="contacto.html" class="login-button">Abrir Contacto ↗</a></div>
        <div class="inbox-metrics"><div><span>Mensajes</span><strong data-count-total>0</strong></div><div><span>Pendientes</span><strong data-count-pending>0</strong></div><div><span>Sugerencias</span><strong data-count-suggestions>0</strong></div></div>
        <div class="inventory-history-filters">
            <label for="inbox-reason">Motivo<select id="inbox-reason"><option value="all">Todos los motivos</option></select></label>
            <label for="inbox-state">Estado<select id="inbox-state"><option value="all">Todos los estados</option></select></label>
            <label for="inbox-search">Buscar mensajes<input type="search" id="inbox-search" placeholder="Buscar por texto…"></label>
        </div>
        <p class="inbox-feedback" role="status" aria-live="polite"></p>
        <p class="inbox-empty" role="status"></p>
        <div class="inbox-list"></div>
        <button type="button" class="login-button inbox-more" hidden>Ver más mensajes</button>
        <p class="inbox-note">Hasta 100 mensajes locales. Puedes eliminarlos individualmente. No se incluyen en las copias de configuración y no se envían a ningún servidor.</p>`;
    admin.append(panel);
    const $=s=>panel.querySelector(s),motivo=$('#inbox-reason'),estado=$('#inbox-state'),buscar=$('#inbox-search'),lista=$('.inbox-list'),mas=$('.inbox-more'),feedback=$('.inbox-feedback');
    const el=(tag,clase,t)=>{const n=document.createElement(tag);if(clase)n.className=clase;if(t!==undefined)n.textContent=t;return n;};
    for(const [id,titulo] of Object.entries(sucreContacto.motivos))motivo.append(new Option(titulo,id));
    for(const [id,titulo] of Object.entries(sucreContacto.estados))estado.append(new Option(titulo,id));
    const normalizar=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const locale=()=>({es:'es-CL',fr:'fr-FR',en:'en-GB'})[document.documentElement.lang]||'es-CL';
    let limite=12;
    function tarjeta(m,fmt){
        const card=el('article','inbox-card');card.dataset.id=m.id;
        const head=el('header','inbox-head'),info=el('div');
        const titulo=el('h3','',sucreContacto.motivos[m.motivo]);
        const autor=el('span','inbox-author',m.alias||'Anónimo');
        if(m.alias)autor.setAttribute('data-contact-custom','');
        const fecha=el('time','',fmt.format(new Date(m.fecha)));fecha.dateTime=new Date(m.fecha).toISOString();
        info.append(titulo,autor,fecha);
        const badge=el('span','inbox-badge',sucreContacto.estados[m.estado]);badge.dataset.state=m.estado;
        head.append(info,badge);
        const mensaje=el('p','inbox-message',m.mensaje);mensaje.setAttribute('data-contact-custom','');
        card.append(head,mensaje);
        if(m.idea){
            const grupo=el('div','inbox-extra');
            const t=el('p','inbox-message',m.idea);t.setAttribute('data-contact-custom','');
            grupo.append(el('strong','','Funcionalidad o producto sugerido'),t);card.append(grupo);
        }
        if(m.facilidad!==null){
            const grupo=el('div','inbox-rating');grupo.append(el('span','','Facilidad de navegación'),el('strong','',m.facilidad+' / 5'));card.append(grupo);
        }
        const actions=el('div','inbox-actions');
        const label=el('label','','Estado');
        const select=el('select');select.setAttribute('aria-label','Estado del mensaje');
        for(const [id,titulo] of Object.entries(sucreContacto.estados))select.append(new Option(titulo,id));
        select.value=m.estado;
        const borrar=el('button','login-button','Eliminar');borrar.type='button';borrar.dataset.delete='';
        const confirmar=el('div','inbox-confirm');confirmar.hidden=true;
        const si=el('button','button','Eliminar definitivamente');si.type='button';
        const no=el('button','login-button','Cancelar');no.type='button';
        confirmar.append(el('p','','¿Eliminar este mensaje de demostración?'),si,no);
        label.append(select);actions.append(label,borrar);card.append(actions,confirmar);
        select.addEventListener('change',()=>{
            const valor=select.value;
            if(sucreContacto.cambiar(m.id,valor)){
                feedback.textContent='Estado actualizado.';
                const nueva=[...lista.children].find(n=>n.dataset.id===m.id);
                (nueva?.querySelector('select')||estado).focus();
            }else{select.value=m.estado;feedback.textContent='No se pudo actualizar el estado.';}
        });
        borrar.addEventListener('click',()=>{confirmar.hidden=false;borrar.hidden=true;no.focus();});
        no.addEventListener('click',()=>{confirmar.hidden=true;borrar.hidden=false;borrar.focus();});
        si.addEventListener('click',()=>{
            if(sucreContacto.borrar(m.id)){feedback.textContent='Mensaje eliminado.';buscar.focus();}
            else feedback.textContent='No se pudo eliminar el mensaje.';
        });
        return card;
    }
    function render(){
        const todos=sucreContacto.leer(),q=normalizar(buscar.value.trim());
        const filas=todos.filter(m=>(motivo.value==='all'||m.motivo===motivo.value)&&(estado.value==='all'||m.estado===estado.value)&&normalizar(m.mensaje+' '+m.idea+' '+m.alias).includes(q));
        $('[data-count-total]').textContent=todos.length+' / '+sucreContacto.max;
        $('[data-count-pending]').textContent=todos.filter(m=>m.estado==='pendiente').length;
        $('[data-count-suggestions]').textContent=todos.filter(m=>m.motivo==='sugerencia').length;
        lista.replaceChildren(...filas.slice(0,limite).map(m=>tarjeta(m,new Intl.DateTimeFormat(locale(),{dateStyle:'medium',timeStyle:'short'}))));
        $('.inbox-empty').hidden=filas.length>0;
        $('.inbox-empty').textContent=!sucreContacto.disponible()?'No se pudo leer la bandeja local.':todos.length?'No hay mensajes con estos filtros.':'Todavía no hay mensajes en la bandeja.';
        mas.hidden=limite>=filas.length;
    }
    const filtrar=()=>{limite=12;render();};
    motivo.addEventListener('change',filtrar);estado.addEventListener('change',filtrar);buscar.addEventListener('input',filtrar);
    mas.addEventListener('click',()=>{limite+=12;render();});
    document.addEventListener('sucre-contacto-cambio',render);
    window.addEventListener('storage',e=>{if(e.key===null||e.key===sucreContacto.clave)filtrar();});
    window.addEventListener('pageshow',e=>{if(e.persisted)render();});
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    render();
})();

/* ==================================================
   NAVEGACIÓN INTERNA DE ADMINISTRACIÓN
   Vistas por sección: reutilizan los controles y sus eventos.
   Los enlaces # antiguos siguen funcionando y no se borran datos.
   ================================================== */
const sucreAdminVistas = (() => {
    const grupos = [
        {id:'admin-view-summary',titulo:'Resumen',selectores:['.admin-metrics','.admin-analytics']},
        {id:'admin-view-catalog',titulo:'Catálogo',selectores:['[aria-labelledby="admin-catalog-title"]']},
        {id:'admin-view-featured',titulo:'Vitrina',selectores:['#admin-vitrina']},
        {id:'admin-view-inventory',titulo:'Movimientos',selectores:['#inventory-history']},
        {id:'admin-view-changes',titulo:'Historial',selectores:['#admin-change-history']},
        {id:'admin-view-contact',titulo:'Contacto',selectores:['#admin-contact-inbox']},
        {id:'admin-view-orders',titulo:'Pedidos',selectores:['[aria-labelledby="admin-orders-title"]']},
        {id:'admin-view-announcements',titulo:'Anuncios',selectores:['.announcement-editor']},
        {id:'admin-view-settings',titulo:'Configuración',selectores:['#admin-maintenance','#config-backup']}
    ];
    // Resolver enlaces directos, incluidos los identificadores de versiones anteriores.
    function resolver(hash,vistas,documento) {
        let id='';
        try {id=decodeURIComponent(String(hash||'').replace(/^#/,''));} catch {}
        const primera=vistas[0];
        if(!id)return {vista:primera,destino:null};
        const directa=vistas.find(v=>v.id===id);
        if(directa)return {vista:directa,destino:directa.panel};
        const destino=documento.getElementById(id);
        const encontrada=destino&&vistas.find(v=>v.panel.contains(destino));
        return {vista:encontrada||primera,destino:encontrada?destino:null};
    }
    return {grupos,resolver};
})();

(() => {
    const admin=document.querySelector('#admin-demo');
    const intro=admin?.querySelector('.admin-intro');
    if(!intro||admin.querySelector('.admin-view-nav'))return;
    const crear=(tag,clase)=>{
        const el=document.createElement(tag);if(clase)el.className=clase;return el;
    };
    const nav=crear('nav','admin-view-nav');
    nav.setAttribute('aria-label','Navegación de administración');
    const contenedor=crear('div','admin-views');
    const vistas=[];
    const movidos=new Set();
    function grupo(id,titulo,nodos) {
        if(!nodos.length)return;
        const panel=crear('section','admin-view-content');
        panel.id=id;
        panel.tabIndex=-1;
        const acceso=crear('a','admin-view-link');
        acceso.id=id+'-link';
        acceso.href='#'+id;
        acceso.textContent=titulo;
        panel.setAttribute('aria-labelledby',acceso.id);
        // Trasladar el nodo original, no copiar su HTML.
        panel.append(...nodos);
        nodos.forEach(n=>movidos.add(n));
        nav.append(acceso);contenedor.append(panel);
        vistas.push({id,panel,acceso});
    }
    for(const g of sucreAdminVistas.grupos) {
        const nodos=g.selectores.map(sel=>admin.querySelector(sel)).filter(n=>n&&!movidos.has(n));
        grupo(g.id,g.titulo,nodos);
    }
    // No ocultar módulos adicionales que pudieran existir en versiones locales.
    const extras=[...admin.querySelectorAll(':scope > .admin-section')].filter(n=>!movidos.has(n));
    grupo('admin-view-extra','Otros ajustes',extras);
    if(!vistas.length)return;
    intro.after(nav,contenedor);
    if(vistas.some(v=>v.id==='admin-view-inventory')&&vistas.some(v=>v.id==='admin-view-catalog')){
        const movimientos=vistas.find(v=>v.id==='admin-view-inventory').panel.querySelector('.admin-section-heading');
        if(movimientos){
            const editar=crear('a','login-button');
            editar.href='#admin-view-catalog';editar.textContent='Gestionar existencias';
            movimientos.append(editar);
        }
    }

    function mostrar(vista){
        if(!vista)return;
        for(const v of vistas) {
            const activa=v===vista;
            v.panel.hidden=!activa;
            if(activa)v.acceso.setAttribute('aria-current','location');
            else v.acceso.removeAttribute('aria-current');
        }
    }
    function navegar(scroll=false){
        const resultado=sucreAdminVistas.resolver(location.hash,vistas,document);
        mostrar(resultado.vista);
        if(scroll&&resultado.destino)requestAnimationFrame(()=>{
            if(resultado.vista.panel.hidden)return;
            resultado.destino.scrollIntoView({block:'start'});
        });
    }
    // Mostrar el panel antes de que el navegador siga su enlace de anclaje.
    // No interceptar clics modificados ni su navegación nativa.
    admin.addEventListener('click',e=>{
        const a=e.target.closest('a[href^="#admin-view-"]');
        if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        const v=vistas.find(v=>'#'+v.id===a.getAttribute('href'));
        if(v)mostrar(v);
    });
    window.addEventListener('hashchange',()=>navegar(true));
    window.addEventListener('pageshow',e=>{if(e.persisted)navegar(false);});
    navegar(Boolean(location.hash));
})();


// Actualizar la visibilidad al iniciar y cuando cambia el día local.
(() => {
    const pagina=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');
    for(const grid of document.querySelectorAll('.product-grid')){
        const tarjetas=[...grid.querySelectorAll('.product')];
        if(!tarjetas.length)continue;
        for(const [i,t] of tarjetas.entries()){
            const id=t.dataset.searchKey||sucreCatalogo.claveTarjeta(t,pagina,i);
            if(!sucreAdminCatalogo.enTemporada(id))t.classList.add('sucre-out-of-season');
        }
        if(['ediciones','complementos'].includes(pagina)&&tarjetas.every(t=>t.classList.contains('sucre-out-of-season'))){
            const mensaje=document.createElement('p');mensaje.className='schedule-empty';
            mensaje.textContent='No hay creaciones disponibles en estas fechas.';grid.after(mensaje);
        }
    }
    const firma=()=>{const datos=sucreAdminCatalogo.leer(),hoy=sucreAdminCatalogo.fechaLocal();
        return JSON.stringify(Object.entries(datos).filter(([,f])=>f.desde||f.hasta).map(([id,f])=>[id,sucreAdminCatalogo.estadoTemporada(f,hoy)]));};
    let anterior=firma();
    function comprobar(){
        if(document.hidden)return;
        const actual=firma();
        if(actual===anterior)return;
        anterior=actual;
        if(document.querySelector('#admin-demo'))document.dispatchEvent(new Event('sucre-temporada-cambio'));
        else if(document.querySelector('.product-grid,#checkout')||['bandejas','comparador','colecciones','galeria','recomendador'].includes(pagina)){
            if(document.hidden)return;
            location.reload();
        }else document.dispatchEvent(new Event('sucre-temporada-cambio'));
    }
    // No preguntar al servidor: calendario de demostración del dispositivo.
    setInterval(()=>{if(!document.hidden)comprobar();},30000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)comprobar();});
    window.addEventListener('pageshow',comprobar);
})();
