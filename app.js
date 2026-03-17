import { appData } from './datos.js';

const container = document.getElementById('app-container');
const userDisplay = document.getElementById('userDisplay');

// --- FUNCIÓN 1: DASHBOARD (LANDING) ---
function renderDashboard() {
    container.innerHTML = `
        <div class="text-center mb-5">
            <h1 class="display-4 fw-bold">HALA-JOBS</h1>
            <p class="lead">Buscas trabajo o buscas a alguien para trabajar, aquí lo encontrarás.</p>
            <div class="mt-3">
                <button class="btn btn-dark me-2">Otras ofertas</button>
                <button class="btn btn-outline-dark">Ofertas propias</button>
            </div>
        </div>
        <div class="row">
            <div class="col-md-6 text-center">
                <h3 class="text-primary">Ofertas de empleo</h3>
                <div id="listaOfertas"></div>
            </div>
            <div class="col-md-6 text-center">
                <h3 class="text-success">Demanda de trabajo</h3>
                <div id="listaDemandas"></div>
            </div>
        </div>`;
    
    appData.publicaciones.forEach(pub => {
        const targetId = pub.tipo === 'oferta' ? 'listaOfertas' : 'listaDemandas';
        const cardClass = pub.tipo === 'oferta' ? 'card-oferta' : 'card-demanda';
        document.getElementById(targetId).innerHTML += `
            <div class="card mb-3 shadow-sm ${cardClass}">
                <div class="card-body d-flex align-items-center">
                    <div class="flex-grow-1 text-start">
                        <h5 class="mb-1">${pub.titulo}</h5>
                        <p class="small text-muted mb-0">${pub.desc}</p>
                        <strong class="small">- ${pub.autor}</strong>
                    </div>
                </div>
            </div>`;
    });
}

// --- FUNCIÓN 2: LOGIN ---
function renderLogin() {
    container.innerHTML = `
        <div class="card mx-auto shadow" style="max-width: 450px;">
            <div class="card-header bg-primary text-white text-center py-3">
                <h4 class="mb-0">INICIO DE SESIÓN</h4>
            </div>
            <div class="card-body p-4">
                <label class="form-label">Usuario (Email)</label>
                <input type="email" id="loginEmail" class="form-control mb-3" placeholder="ejemplo@test.com">
                <label class="form-label">Contraseña</label>
                <input type="password" id="loginPass" class="form-control mb-4">
                <button id="doLogin" class="btn btn-primary w-100">Iniciar sesión</button>
            </div>
        </div>`;

    document.getElementById('doLogin').onclick = () => {
        const email = document.getElementById('loginEmail').value;
        const user = appData.usuarios.find(u => u.email === email);
        if (user) {
            appData.usuarioLogueado = user;
            userDisplay.innerText = user.email;
            renderDashboard();
        } else {
            alert("Usuario no encontrado");
        }
    };
}

// --- FUNCIÓN 3: GESTIÓN OFERTAS ---
function renderGestionOfertas() {
    container.innerHTML = `
        <h2>Gestión de ofertas y demandas</h2>
        <div class="row mt-4">
            <div class="col-md-5">
                <h5>Formulario</h5>
                <input type="text" id="newTit" class="form-control mb-2" placeholder="Título">
                <textarea id="newDesc" class="form-control mb-2" placeholder="Descripción"></textarea>
                <select id="newTipo" class="form-control mb-3">
                    <option value="oferta">Oferta</option>
                    <option value="demanda">Demanda</option>
                </select>
                <button id="btnGuardar" class="btn btn-dark w-100">Publicar</button>
            </div>
            <div class="col-md-7">
                <h5>Consulta/Borrado</h5>
                <ul class="list-group" id="listaGestion"></ul>
            </div>
        </div>`;

    const dibujarLista = () => {
        const lista = document.getElementById('listaGestion');
        lista.innerHTML = "";
        appData.publicaciones.forEach((p, i) => {
            lista.innerHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <span><strong>${p.tipo.toUpperCase()}:</strong> ${p.titulo}</span>
                    <button class="btn btn-danger btn-sm" onclick="borrarP(${i})">Borrar</button>
                </li>`;
        });
    };

    document.getElementById('btnGuardar').onclick = () => {
        appData.publicaciones.push({
            titulo: document.getElementById('newTit').value,
            desc: document.getElementById('newDesc').value,
            tipo: document.getElementById('newTipo').value,
            autor: appData.usuarioLogueado?.nombre || "Anónimo",
            color: document.getElementById('newTipo').value === 'oferta' ? 'primary' : 'success'
        });
        dibujarLista();
    };

    window.borrarP = (i) => {
        appData.publicaciones.splice(i, 1);
        dibujarLista();
    };
    dibujarLista();
}

// --- FUNCIÓN 4: GESTIÓN USUARIOS ---
function renderGestionUsuarios() {
    container.innerHTML = `
        <h3>Gestión Usuarios</h3>
        <div class="bg-light p-4 border">
            <input type="text" class="form-control mb-3 w-50" placeholder="Buscar usuario...">
            <table class="table table-bordered bg-white">
                <thead><tr><th>Nombre</th><th>Tipo</th><th>Fecha</th><th>Acción</th></tr></thead>
                <tbody id="tablaUsuarios"></tbody>
            </table>
        </div>`;

    const tabla = document.getElementById('tablaUsuarios');
    appData.usuarios.forEach((u, i) => {
        tabla.innerHTML += `
            <tr>
                <td>${u.nombre}</td>
                <td>${u.tipo}</td>
                <td>${u.fecha}</td>
                <td><button class="btn btn-danger btn-sm" onclick="borrarU(${i})">Baja</button></td>
            </tr>`;
    });

    window.borrarU = (i) => {
        appData.usuarios.splice(i, 1);
        renderGestionUsuarios();
    };
}

// --- EVENTOS DEL MENÚ ---
document.getElementById('linkHome').onclick = renderDashboard;
document.getElementById('linkGestion').onclick = renderGestionOfertas;
document.getElementById('linkUsuarios').onclick = renderGestionUsuarios;
document.getElementById('btnNavLogin').onclick = renderLogin;

// Carga inicial
renderDashboard();