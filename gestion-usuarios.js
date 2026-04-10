// gestion-usuarios.js — Alta, consulta y borrado de usuarios
// Usa IndexedDB a través del módulo almacenaje.js

import {
	inicializarDB,
	obtenerTodosUsuarios,
	obtenerUsuarioPorEmail,
	agregarUsuario,
	eliminarUsuario,
	obtenerUsuarioActivo,
} from "./almacenaje.js";

// ─────────────────────────────────────────────
// INICIALIZACIÓN
// ─────────────────────────────────────────────

async function init() {
	await inicializarDB();

	const email = obtenerUsuarioActivo();
	document.getElementById("usuarioActivo").innerText = email ? email : "-no login-";

	await dibujarTablaUsuarios();
}

// ─────────────────────────────────────────────
// TABLA — columnas: Nombre, Email, Contraseña, Tipo, Fecha, Acción
// ─────────────────────────────────────────────

async function dibujarTablaUsuarios() {
	const tbody = document.getElementById("tablaUsuarios");
	const usuarios = await obtenerTodosUsuarios();

	tbody.innerHTML = "";

	if (usuarios.length === 0) {
		tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No hay usuarios registrados.</td></tr>`;
		return;
	}

	usuarios.forEach((usuario) => {
		const fila = document.createElement("tr");

		fila.innerHTML = `
			<td>${usuario.nombre}</td>
			<td>${usuario.email}</td>
			<td><code>${usuario.password}</code></td>
			<td><span class="badge ${usuario.tipo === "Ofertante" ? "bg-primary" : "bg-success"}">${usuario.tipo}</span></td>
			<td>${usuario.fecha}</td>
			<td><button class="btn btn-danger btn-sm">Dar de baja</button></td>
		`;

		fila.querySelector("button").addEventListener("click", async () => {
			await eliminarUsuario(usuario.id);
			await dibujarTablaUsuarios();
		});

		tbody.appendChild(fila);
	});
}

// ─────────────────────────────────────────────
// FORMULARIO — NUEVO USUARIO
// ─────────────────────────────────────────────

document.getElementById("botonAnadirUsuario").addEventListener("click", async function () {
	const nombre = document.getElementById("inputNombre").value.trim();
	const email = document.getElementById("inputEmail").value.trim();
	const password = document.getElementById("inputPassword").value;
	const tipo = document.getElementById("selectTipo").value;
	const mensajeError = document.getElementById("mensajeErrorUsuario");
	const mensajeOk = document.getElementById("mensajeOkUsuario");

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
	await dibujarTablaUsuarios();

	document.getElementById("inputNombre").value = "";
	document.getElementById("inputEmail").value = "";
	document.getElementById("inputPassword").value = "";
	mensajeError.style.display = "none";
	mensajeOk.style.display = "block";

	setTimeout(() => (mensajeOk.style.display = "none"), 3000);
});

// ─────────────────────────────────────────────
// ARRANQUE
// ─────────────────────────────────────────────

init();
