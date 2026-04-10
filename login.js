// login.js — Lógica de login, registro y recuperación de contraseña
// Usa IndexedDB a través del módulo almacenaje.js

import {
	inicializarDB,
	obtenerUsuarioPorEmail,
	agregarUsuario,
	actualizarPasswordUsuario,
	loguearUsuario,
	obtenerUsuarioActivo,
} from "./almacenaje.js";

// ─────────────────────────────────────────────
// SECCIONES
// ─────────────────────────────────────────────

const seccionLogin = document.getElementById("seccionLogin");
const seccionRegistro = document.getElementById("seccionRegistro");
const seccionOlvido = document.getElementById("seccionOlvido");

function mostrarSoloSeccion(seccion) {
	seccionLogin.style.display = "none";
	seccionRegistro.style.display = "none";
	seccionOlvido.style.display = "none";
	seccion.style.display = "block";
}

// ─────────────────────────────────────────────
// MOSTRAR USUARIO ACTIVO EN NAVBAR
// ─────────────────────────────────────────────

function mostrarUsuarioActivo() {
	const email = obtenerUsuarioActivo();
	const span = document.getElementById("usuarioActivo");
	if (span) {
		span.innerText = email ? email : "-no login-";
	}
}

// ─────────────────────────────────────────────
// EVENTO DOMContentLoaded
// ─────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", async function () {
	await inicializarDB();

	// Mostrar usuario activo en navbar al cargar la página
	mostrarUsuarioActivo();

	// Mostrar sección login por defecto
	mostrarSoloSeccion(seccionLogin);

	// ── BOTÓN INICIAR SESIÓN ──
	document.getElementById("loginButton").addEventListener("click", async function (e) {
		e.preventDefault();
		const email = document.getElementById("inputEmail").value.trim();
		const password = document.getElementById("inputPassword").value;
		const mensajeError = document.getElementById("mensajeErrorLogin");

		// almacenaje.loguearUsuario autentica y guarda en localStorage
		const exito = await loguearUsuario(email, password);

		if (exito) {
			mostrarUsuarioActivo();
			mensajeError.style.display = "none";
			window.location.href = "index.html";
		} else {
			mensajeError.style.display = "block";
		}
	});

	// ── ENLACE REGISTRO ──
	document.getElementById("enlaceRegistro").addEventListener("click", function (e) {
		e.preventDefault();
		mostrarSoloSeccion(seccionRegistro);
	});

	// ── ENLACE OLVIDÉ CONTRASEÑA ──
	document.getElementById("enlaceOlvidePassword").addEventListener("click", function (e) {
		e.preventDefault();
		mostrarSoloSeccion(seccionOlvido);
	});

	// ── BOTÓN REGISTRARSE ──
	document.getElementById("botonRegistrarse").addEventListener("click", async function () {
		const nombre = document.getElementById("inputNombre").value.trim();
		const email = document.getElementById("inputEmailRegistro").value.trim();
		const password = document.getElementById("inputPasswordRegistro").value;
		const tipo = document.getElementById("selectTipo").value;
		const mensajeError = document.getElementById("mensajeErrorRegistro");
		const mensajeOk = document.getElementById("mensajeOkRegistro");

		if (!nombre || !email || !password) {
			mensajeError.innerText = "Por favor rellena todos los campos.";
			mensajeError.style.display = "block";
			mensajeOk.style.display = "none";
			return;
		}

		const existe = await obtenerUsuarioPorEmail(email);
		if (existe) {
			mensajeError.innerText = "Ese email ya está registrado.";
			mensajeError.style.display = "block";
			mensajeOk.style.display = "none";
			return;
		}

		const nuevoUsuario = {
			nombre,
			email,
			password,
			tipo,
			fecha: new Date().toLocaleDateString("es-ES"),
		};

		await agregarUsuario(nuevoUsuario);
		mensajeError.style.display = "none";
		mensajeOk.style.display = "block";

		document.getElementById("inputNombre").value = "";
		document.getElementById("inputEmailRegistro").value = "";
		document.getElementById("inputPasswordRegistro").value = "";
	});

	// ── ENLACE VOLVER AL LOGIN (desde registro) ──
	document.getElementById("enlaceVolverLogin").addEventListener("click", function (e) {
		e.preventDefault();
		mostrarSoloSeccion(seccionLogin);
	});

	// ── BOTÓN RESTABLECER CONTRASEÑA ──
	document.getElementById("botonRestablecer").addEventListener("click", async function () {
		const email = document.getElementById("inputEmailOlvido").value.trim();
		const passwordNueva = document.getElementById("inputPasswordNueva").value;
		const mensajeError = document.getElementById("mensajeErrorOlvido");
		const mensajeOk = document.getElementById("mensajeOkOlvido");

		if (!email || !passwordNueva) {
			mensajeError.innerText = "Por favor rellena todos los campos.";
			mensajeError.style.display = "block";
			mensajeOk.style.display = "none";
			return;
		}

		try {
			await actualizarPasswordUsuario(email, passwordNueva);
			mensajeError.style.display = "none";
			mensajeOk.style.display = "block";
			document.getElementById("inputEmailOlvido").value = "";
			document.getElementById("inputPasswordNueva").value = "";
		} catch {
			mensajeError.innerText = "No existe ningún usuario con ese email.";
			mensajeError.style.display = "block";
			mensajeOk.style.display = "none";
		}
	});

	// ── ENLACE VOLVER AL LOGIN (desde olvido) ──
	document.getElementById("enlaceVolverLoginOlvido").addEventListener("click", function (e) {
		e.preventDefault();
		mostrarSoloSeccion(seccionLogin);
	});
});
