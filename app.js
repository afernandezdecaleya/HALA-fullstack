import { appData } from "./datos.js";

const container = document.getElementById("app-container");
const userDisplay = document.getElementById("userDisplay");
const btnNavLogin = document.getElementById("btnNavLogin");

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

	appData.publicaciones.forEach((pub) => {
		const targetId = pub.tipo === "oferta" ? "listaOfertas" : "listaDemandas";
		const cardClass = pub.tipo === "oferta" ? "card-oferta" : "card-demanda";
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
        <div class="login-wrapper">
            <div class="login-box">
                <div class="login-header">
                    <h2>INICIO DE SESIÓN</h2>
                </div>
                <div class="login-body">
                    <div id="loginError" class="login-error" style="display:none;">
                        Usuario o contraseña incorrectos.
                    </div>
                    <div class="login-field">
                        <label for="loginEmail">Usuario</label>
                        <input type="email" id="loginEmail" placeholder="ejemplo@test.com" autocomplete="username">
                    </div>
                    <div class="login-field">
                        <label for="loginPass">Contraseña</label>
                        <input type="password" id="loginPass" placeholder="••••••••" autocomplete="current-password">
                    </div>
                    <button id="doLogin">Iniciar sesión</button>
                </div>
                <div class="login-footer">
                    <a href="#" id="linkRegistro">Registrarse</a>
                    <a href="#" id="linkOlvido">¿Ha olvidado su contraseña?</a>
                </div>
            </div>
        </div>`;

	// Listener principal del botón login
	document.getElementById("doLogin").addEventListener("click", () => {
		const email = document.getElementById("loginEmail").value.trim();
		const pass = document.getElementById("loginPass").value;
		const errorDiv = document.getElementById("loginError");

		const user = appData.usuarios.find((u) => u.email === email && u.password === pass);

		if (user) {
			appData.usuarioLogueado = user;
			userDisplay.innerText = user.email;
			btnNavLogin.textContent = "Cerrar sesión";
			renderDashboard();
		} else {
			errorDiv.style.display = "block";
		}
	});

	// Permitir pulsar Enter para hacer login
	document.getElementById("loginPass").addEventListener("keydown", (e) => {
		if (e.key === "Enter") document.getElementById("doLogin").click();
	});

	// Enlace registrarse → va a gestión de usuarios (alta)
	document.getElementById("linkRegistro").addEventListener("click", (e) => {
		e.preventDefault();
		renderGestionUsuarios();
	});

	// Enlace olvidó contraseña → aviso simple
	document.getElementById("linkOlvido").addEventListener("click", (e) => {
		e.preventDefault();
		alert("Funcionalidad de recuperación de contraseña no disponible en este prototipo.");
	});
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
		const lista = document.getElementById("listaGestion");
		lista.innerHTML = "";
		appData.publicaciones.forEach((p, i) => {
			lista.innerHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <span><strong>${p.tipo.toUpperCase()}:</strong> ${p.titulo}</span>
                    <button class="btn btn-danger btn-sm borrar-pub" data-index="${i}">Borrar</button>
                </li>`;
		});
		// Listeners de borrado con delegación
		lista.querySelectorAll(".borrar-pub").forEach((btn) => {
			btn.addEventListener("click", () => {
				appData.publicaciones.splice(Number(btn.dataset.index), 1);
				dibujarLista();
			});
		});
	};

	document.getElementById("btnGuardar").addEventListener("click", () => {
		appData.publicaciones.push({
			titulo: document.getElementById("newTit").value,
			desc: document.getElementById("newDesc").value,
			tipo: document.getElementById("newTipo").value,
			autor: appData.usuarioLogueado?.nombre || "Anónimo",
			color: document.getElementById("newTipo").value === "oferta" ? "primary" : "success",
		});
		dibujarLista();
	});

	dibujarLista();
}

// --- FUNCIÓN 4: GESTIÓN USUARIOS ---
function renderGestionUsuarios() {
	container.innerHTML = `
        <h3>Gestión Usuarios</h3>
        <div class="row mt-4">
            <div class="col-md-5">
                <h5>Añadir usuario</h5>
                <input type="text"  id="uNombre" class="form-control mb-2" placeholder="Nombre">
                <input type="email" id="uEmail"  class="form-control mb-2" placeholder="Email">
                <input type="password" id="uPass" class="form-control mb-2" placeholder="Contraseña">
                <select id="uTipo" class="form-control mb-3">
                    <option value="Ofertante">Ofertante</option>
                    <option value="Demandante">Demandante</option>
                </select>
                <button id="btnAddUser" class="btn btn-dark w-100">Añadir usuario</button>
            </div>
            <div class="col-md-7">
                <h5>Usuarios registrados</h5>
                <div class="bg-light p-3 border">
                    <table class="table table-bordered bg-white mb-0">
                        <thead><tr><th>Nombre</th><th>Tipo</th><th>Fecha</th><th>Acción</th></tr></thead>
                        <tbody id="tablaUsuarios"></tbody>
                    </table>
                </div>
            </div>
        </div>`;

	const dibujarTabla = () => {
		const tabla = document.getElementById("tablaUsuarios");
		tabla.innerHTML = "";
		appData.usuarios.forEach((u, i) => {
			tabla.innerHTML += `
                <tr>
                    <td>${u.nombre}</td>
                    <td>${u.tipo}</td>
                    <td>${u.fecha}</td>
                    <td><button class="btn btn-danger btn-sm borrar-user" data-index="${i}">Baja</button></td>
                </tr>`;
		});
		tabla.querySelectorAll(".borrar-user").forEach((btn) => {
			btn.addEventListener("click", () => {
				appData.usuarios.splice(Number(btn.dataset.index), 1);
				dibujarTabla();
			});
		});
	};

	document.getElementById("btnAddUser").addEventListener("click", () => {
		const nombre = document.getElementById("uNombre").value.trim();
		const email = document.getElementById("uEmail").value.trim();
		const pass = document.getElementById("uPass").value;
		const tipo = document.getElementById("uTipo").value;
		if (!nombre || !email || !pass) {
			alert("Rellena todos los campos");
			return;
		}
		appData.usuarios.push({
			id: Date.now(),
			nombre,
			email,
			password: pass,
			tipo,
			fecha: new Date().toLocaleDateString("es-ES"),
		});
		dibujarTabla();
	});

	dibujarTabla();
}

// --- EVENTOS DEL MENÚ ---
document.getElementById("linkHome").addEventListener("click", (e) => {
	e.preventDefault();
	renderDashboard();
});
document.getElementById("linkGestion").addEventListener("click", (e) => {
	e.preventDefault();
	renderGestionOfertas();
});
document.getElementById("linkUsuarios").addEventListener("click", (e) => {
	e.preventDefault();
	renderGestionUsuarios();
});

btnNavLogin.addEventListener("click", () => {
	if (appData.usuarioLogueado) {
		appData.usuarioLogueado = null;
		userDisplay.innerText = "Invitado";
		btnNavLogin.textContent = "Login";
		renderDashboard();
	} else {
		renderLogin();
	}
});

// Carga inicial
renderDashboard();
