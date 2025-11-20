// Variable global para almacenar el usuario actualmente logueado
let usuarioActual = null;

// Obtener elementos del DOM
const loginForm = document.getElementById('login-form');
const loginContainer = document.getElementById('login-container');
const appContainer = document.getElementById('app-container');

// --- SIMULACIÓN DE BASE DE DATOS (localStorage) ---

// 1. Usuarios de Prueba (Administrador, Bibliotecario, Lector)
const USUARIOS_INICIALES = [
    { id: 1, email: "admin@app.com", password: "123", rol: "Administrador", nombre: "Admin Master" },
    { id: 2, email: "gerente@app.com", password: "123", rol: "gerente", nombre: "gerente Laura" },
    { id: 3, email: "miembro@app.com", password: "123", rol: "miembro", nombre: "miembro Galdos" }
];

// 2. Libros de Prueba
const LIBROS_INICIALES = [
    { id: 101, titulo: "Cien Años de Soledad", autor: "G. García Márquez", ISBN: "978-0307455297", cantidad_total: 5, cantidad_disponible: 3 },
    { id: 102, titulo: "Don Quijote de la Mancha", autor: "M. de Cervantes", ISBN: "978-8420468974", cantidad_total: 10, cantidad_disponible: 8 },
    { id: 103, titulo: "1984", autor: "George Orwell", ISBN: "978-8499890940", cantidad_total: 7, cantidad_disponible: 7 },
];

// Función para inicializar los datos en localStorage si no existen
function inicializarDatos() {
    if (!localStorage.getItem('usuarios')) {
        localStorage.setItem('usuarios', JSON.stringify(USUARIOS_INICIALES));
    }
    if (!localStorage.getItem('libros')) {
        localStorage.setItem('libros', JSON.stringify(LIBROS_INICIALES));
    }
    if (!localStorage.getItem('transacciones')) {
        localStorage.setItem('transacciones', JSON.stringify([]));
    }
}
inicializarDatos();

// --- FUNCIONES DE AUTENTICACIÓN ---

function handleLogin(event) {
    event.preventDefault(); // Evita que la página se recargue

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Obtener y buscar usuarios
    const usuarios = JSON.parse(localStorage.getItem('usuarios'));
    const usuario = usuarios.find(
        u => u.email === email && u.password === password
    );

    if (usuario) {
        usuarioActual = usuario;
        
        // Ocultar el login y mostrar la aplicación
        loginContainer.style.display = 'none';
        appContainer.style.display = 'flex'; // Hacemos visible el contenedor de la aplicación
        
        cargarVistaPrincipal();
        
        console.log(`Usuario logueado: ${usuario.rol}`);
        alert(`¡Bienvenido(a), ${usuario.nombre}! Has iniciado sesión como ${usuario.rol}.`);
        
    } else {
        alert("Credenciales incorrectas. Intenta con los usuarios de prueba.");
    }
}

function logout() {
    usuarioActual = null;
    loginContainer.style.display = 'block'; // Mostrar el login
    appContainer.innerHTML = ''; // Limpiar la app
    appContainer.style.display = 'none'; // Ocultar el contenedor de la aplicación
    document.getElementById('login-form').reset(); // Resetear campos del form
    alert("Has cerrado sesión.");
}

// Escuchar el evento de envío del formulario
if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
}


// --- LÓGICA DE VISTAS Y ROLES ---

function cargarVistaPrincipal() {
    // 1. Limpiar el contenedor
    appContainer.innerHTML = '';

    // 2. Agregar un encabezado de la aplicación y botón de Logout
    appContainer.innerHTML += `
        <div class="header-app" style="display: flex; justify-content: space-between; align-items: center; width: 100%; margin-bottom: 20px;">
            <h2>Panel de ${usuarioActual.rol}</h2>
            <button id="logout-btn" onclick="logout()" style="background-color: #dc3545; color: white; padding: 10px; border: none; border-radius: 4px; cursor: pointer;">Cerrar Sesión</button>
        </div>
    `;

    // 3. Crear el Catálogo de Libros (Visible para todos)
    appContainer.innerHTML += crearPanelCatalogo();
    
    // 4. Determinar qué paneles de gestión mostrar según el rol
    if (usuarioActual.rol === 'Administrador') {
        appContainer.innerHTML += crearPanelGestionUsuarios();
        appContainer.innerHTML += crearPanelReporteTransacciones();
    }
    
    if (usuarioActual.rol === 'Bibliotecario') {
        appContainer.innerHTML += crearPanelGestionLibros();
        appContainer.innerHTML += crearPanelGestionPrestamos();
    }

    // 5. Rellenar el catálogo con los datos
    mostrarLibros();
}

// --- FUNCIONES DE RENDERIZADO DE PANELES ---

function crearPanelCatalogo() {
    return `
        <section id="catalogo-libros" class="panel-seccion" style="width: 100%;">
            <h3>📖 Catálogo de Libros</h3>
            <div id="lista-libros">
                </div>
        </section>
    `;
}

// Función para generar dinámicamente la tabla de libros
function mostrarLibros() {
    const libros = JSON.parse(localStorage.getItem('libros'));
    const listaLibrosDiv = document.getElementById('lista-libros');

    let tablaHTML = `
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <thead>
                <tr style="background-color: #f2f2f2;">
                    <th style="border: 1px solid #ddd; padding: 10px; text-align: left;">Título</th>
                    <th style="border: 1px solid #ddd; padding: 10px; text-align: left;">Autor</th>
                    <th style="border: 1px solid #ddd; padding: 10px; text-align: left;">ISBN</th>
                    <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">Disponible</th>
                    <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">Acción</th>
                </tr>
            </thead>
            <tbody>
    `;

    libros.forEach(libro => {
        const puedePrestar = libro.cantidad_disponible > 0;
        
        let accionBoton = '';
        if (usuarioActual.rol === 'Lector') {
            const btnClase = puedePrestar ? 'btn-prestar' : 'btn-agotado';
            const btnTexto = puedePrestar ? 'Solicitar Préstamo' : 'Agotado';
            const btnDisabled = puedePrestar ? '' : 'disabled';
            // Nota: Aquí se llamará a la función prestarLibro(libro.id) en el futuro
            accionBoton = `<button class="${btnClase}" ${btnDisabled} style="padding: 5px 10px; cursor: pointer;">${btnTexto}</button>`;
        } else if (usuarioActual.rol === 'Bibliotecario') {
            // Nota: Aquí se llamará a funciones de edición/eliminación en el futuro
            accionBoton = `<button style="background-color: orange; color: white;">Editar</button>`;
        } else {
            accionBoton = 'N/A';
        }

        tablaHTML += `
            <tr style="border: 1px solid #ddd;">
                <td style="border: 1px solid #ddd; padding: 10px;">${libro.titulo}</td>
                <td style="border: 1px solid #ddd; padding: 10px;">${libro.autor}</td>
                <td style="border: 1px solid #ddd; padding: 10px;">${libro.ISBN}</td>
                <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${libro.cantidad_disponible}</td>
                <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${accionBoton}</td>
            </tr>
        `;
    });

    tablaHTML += `
            </tbody>
        </table>
    `;
    listaLibrosDiv.innerHTML = tablaHTML;
}

// Esqueletos de los Paneles (sin funcionalidad aún)
function crearPanelGestionLibros() {
    return `
        <section id="gestion-libros" class="panel-seccion" style="width: 100%;">
            <h3>➕ Gestión de Libros (Bibliotecario)</h3>
            <p>Aquí irá el formulario y la tabla para Agregar/Editar/Eliminar libros.</p>
        </section>
    `;
}

function crearPanelGestionPrestamos() {
    return `
        <section id="gestion-prestamos" class="panel-seccion" style="width: 100%;">
            <h3>🔄 Préstamos y Devoluciones (Bibliotecario)</h3>
            <p>Aquí se registrarán manualmente los préstamos y devoluciones.</p>
        </section>
    `;
}

function crearPanelGestionUsuarios() {
    return `
        <section id="gestion-usuarios" class="panel-seccion" style="width: 100%;">
            <h3>👥 Gestión de Usuarios y Roles (Administrador)</h3>
            <p>Aquí se listarán los usuarios y se podrán cambiar sus roles.</p>
        </section>
    `;
}

function crearPanelReporteTransacciones() {
    return `
        <section id="reporte-transacciones" class="panel-seccion" style="width: 100%;">
            <h3>📊 Reporte de Transacciones (Administrador)</h3>
            <p>Aquí se listarán todos los registros de préstamos y devoluciones.</p>
        </section>
    `;
}