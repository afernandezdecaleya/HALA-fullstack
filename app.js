import { appData } from "./datos.js";

const container = document.getElementById("app-container");
const userDisplay = document.getElementById("userDisplay");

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
        <div class="row justify-content-center mt-4">
            <div class="col-md-5">
                <div class="card shadow">
                    <div class="card-header login-header text-center py-3">
                        <h4 class="mb-0">INICIO DE SESIÓN</h4>
                    </div>
                    <div class="card-body p-4">
                        <div id="loginError" class="alert alert-danger d-none">
                            Usuario o contraseña incorrectos.
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Usuario</label>
                            <input type="email" id="loginEmail" class="form-control" placeholder="ejemplo@test.com">
                        </div>
                        <div class="mb-4">
                            <label class="form-label">Contraseña</label>
                            <input type="password" id="loginPass" class="form-control">
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <a href="#" id="linkRegistro" class="small text-muted">Registrarse</a>
                            <button id="doLogin" class="btn btn-login">Iniciar sesión</button>
                        </div>
                    </div>
                    <div class="card-footer text-end">
                        <a href="#" id="linkOlvido" class="small text-muted">¿Ha olvidado su contraseña?</a>
                    </div>
                </div>
            </div>
        </div>`;

	document.getElementById("doLogin").addEventListener("click", () => {
		const email = document.getElementById("loginEmail").value;
		const pass = document.getElementById("loginPass").value;
		const user = appData.usuarios.find((u) => u.email === email && u.password === pass);

		if (user) {
			appData.usuarioLogueado = user;
			userDisplay.innerText = user.email;
			renderDashboard();
		} else {
			document.getElementById("loginError").classList.remove("d-none");
		}
	});

	document.getElementById("linkRegistro").addEventListener("click", (e) => {
		e.preventDefault();
		renderRegistro();
	});

	document.getElementById("linkOlvido").addEventListener("click", (e) => {
		e.preventDefault();
		renderOlvidoPassword();
	});
}

// --- FUNCIÓN 2b: REGISTRO ---
function renderRegistro() {
	container.innerHTML = `
        <div class="row justify-content-center mt-4">
            <div class="col-md-5">
                <div class="card shadow">
                    <div class="card-header login-header text-center py-3">
                        <h4 class="mb-0">REGISTRO</h4>
                    </div>
                    <div class="card-body p-4">
                        <div id="registroError" class="alert alert-danger d-none"></div>
                        <div id="registroOk" class="alert alert-success d-none">
                            Usuario registrado correctamente.
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Nombre</label>
                            <input type="text" id="regNombre" class="form-control">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Email</label>
                            <input type="email" id="regEmail" class="form-control">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Contraseña</label>
                            <input type="password" id="regPass" class="form-control">
                        </div>
                        <div class="mb-4">
                            <label class="form-label">Tipo</label>
                            <select id="regTipo" class="form-select">
                                <option value="Ofertante">Ofertante</option>
                                <option value="Demandante">Demandante</option>
                            </select>
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <a href="#" id="linkVolver" class="small text-muted">Volver al login</a>
                            <button id="doRegistro" class="btn btn-login">Registrarse</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;

	document.getElementById("doRegistro").addEventListener("click", () => {
		const nombre = document.getElementById("regNombre").value.trim();
		const email = document.getElementById("regEmail").value.trim();
		const pass = document.getElementById("regPass").value;
		const tipo = document.getElementById("regTipo").value;
		const errorDiv = document.getElementById("registroError");
		const okDiv = document.getElementById("registroOk");

		if (!nombre || !email || !pass) {
			errorDiv.textContent = "Rellena todos los campos.";
			errorDiv.classList.remove("d-none");
			return;
		}

		const existe = appData.usuarios.find((u) => u.email === email);
		if (existe) {
			errorDiv.textContent = "Ese email ya está registrado.";
			errorDiv.classList.remove("d-none");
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

		errorDiv.classList.add("d-none");
		okDiv.classList.remove("d-none");
	});

	document.getElementById("linkVolver").addEventListener("click", (e) => {
		e.preventDefault();
		renderLogin();
	});
}

// --- FUNCIÓN 2c: OLVIDÓ CONTRASEÑA ---
function renderOlvidoPassword() {
	container.innerHTML = `
        <div class="row justify-content-center mt-4">
            <div class="col-md-5">
                <div class="card shadow">
                    <div class="card-header login-header text-center py-3">
                        <h4 class="mb-0">RESTABLECER CONTRASEÑA</h4>
                    </div>
                    <div class="card-body p-4">
                        <div id="olvidoError" class="alert alert-danger d-none"></div>
                        <div id="olvidoOk" class="alert alert-success d-none">
                            Contraseña actualizada correctamente.
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Email</label>
                            <input type="email" id="olvidoEmail" class="form-control">
                        </div>
                        <div class="mb-4">
                            <label class="form-label">Nueva contraseña</label>
                            <input type="password" id="olvidoPass" class="form-control">
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <a href="#" id="linkVolverOlvido" class="small text-muted">Volver al login</a>
                            <button id="doOlvido" class="btn btn-login">Restablecer</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;

	document.getElementById("doOlvido").addEventListener("click", () => {
		const email = document.getElementById("olvidoEmail").value.trim();
		const pass = document.getElementById("olvidoPass").value;
		const errorDiv = document.getElementById("olvidoError");
		const okDiv = document.getElementById("olvidoOk");

		const user = appData.usuarios.find((u) => u.email === email);

		if (!user) {
			errorDiv.textContent = "No existe ningún usuario con ese email.";
			errorDiv.classList.remove("d-none");
			return;
		}

		user.password = pass;
		errorDiv.classList.add("d-none");
		okDiv.classList.remove("d-none");
	});

	document.getElementById("linkVolverOlvido").addEventListener("click", (e) => {
		e.preventDefault();
		renderLogin();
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
                    <button class="btn btn-danger btn-sm" onclick="borrarP(${i})">Borrar</button>
                </li>`;
		});
	};

	document.getElementById("btnGuardar").onclick = () => {
		appData.publicaciones.push({
			titulo: document.getElementById("newTit").value,
			desc: document.getElementById("newDesc").value,
			tipo: document.getElementById("newTipo").value,
			autor: appData.usuarioLogueado?.nombre || "Anónimo",
			color: document.getElementById("newTipo").value === "oferta" ? "primary" : "success",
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

	const tabla = document.getElementById("tablaUsuarios");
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
document.getElementById("linkHome").onclick = renderDashboard;
document.getElementById("linkGestion").onclick = renderGestionOfertas;
document.getElementById("linkUsuarios").onclick = renderGestionUsuarios;
document.getElementById("btnNavLogin").onclick = renderLogin;

// Carga inicial
renderDashboard();
