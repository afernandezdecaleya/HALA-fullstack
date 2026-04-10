// gestion-ofertas.js — Alta, consulta y borrado de publicaciones + gráfico Canvas
// Usa IndexedDB a través del módulo almacenaje.js

import {
	inicializarDB,
	obtenerTodasPublicaciones,
	agregarPublicacion,
	eliminarPublicacion,
	obtenerUsuarioActivo,
	obtenerUsuarioPorEmail,
} from "./almacenaje.js";

let usuarioActivo = null;

// ─────────────────────────────────────────────
// INICIALIZACIÓN
// ─────────────────────────────────────────────

async function init() {
	await inicializarDB();

	const email = obtenerUsuarioActivo();
	document.getElementById("usuarioActivo").innerText = email ? email : "-no login-";

	if (email) {
		usuarioActivo = await obtenerUsuarioPorEmail(email);
	}

	await refrescarTodo();
}

async function refrescarTodo() {
	const publicaciones = await obtenerTodasPublicaciones();
	mostrarTabla(publicaciones);
	dibujarGrafico(publicaciones);
}

// ─────────────────────────────────────────────
// TABLA — columnas: Título, Email, Fecha, Descripción, Tipo, Acciones
// ─────────────────────────────────────────────

function mostrarTabla(publicaciones) {
	const tbody = document.getElementById("tablaPublicaciones");
	tbody.innerHTML = "";

	if (publicaciones.length === 0) {
		tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No hay publicaciones todavía.</td></tr>`;
		return;
	}

	publicaciones.forEach((pub) => {
		const fila = document.createElement("tr");

		fila.innerHTML = `
			<td>${pub.titulo}</td>
			<td>${pub.email || "—"}</td>
			<td>${pub.fecha || "—"}</td>
			<td class="text-truncate" style="max-width:180px;" title="${pub.desc}">${pub.desc}</td>
			<td><span class="badge ${pub.tipo === "oferta" ? "bg-primary" : "bg-success"}">${pub.tipo.toUpperCase()}</span></td>
			<td><button class="btn btn-danger btn-sm">Borrar</button></td>
		`;

		fila.querySelector("button").addEventListener("click", async () => {
			await eliminarPublicacion(pub.id);
			await refrescarTodo();
		});

		tbody.appendChild(fila);
	});
}

// ─────────────────────────────────────────────
// GRÁFICO CANVAS — nativo HTML5
// ─────────────────────────────────────────────

function dibujarGrafico(publicaciones) {
	const canvas = document.getElementById("graficoPublicaciones");
	if (!canvas) return;

	const ctx = canvas.getContext("2d");
	const ofertas = publicaciones.filter((p) => p.tipo === "oferta").length;
	const demandas = publicaciones.filter((p) => p.tipo === "demanda").length;
	const total = ofertas + demandas;

	const W = canvas.width;
	const H = canvas.height;
	ctx.clearRect(0, 0, W, H);

	// Fondo
	ctx.fillStyle = "#f8f9fa";
	ctx.fillRect(0, 0, W, H);

	// Título
	ctx.fillStyle = "#343a40";
	ctx.font = "bold 13px 'Segoe UI', sans-serif";
	ctx.textAlign = "center";
	ctx.fillText("Ofertas vs Demandas", W / 2, 22);

	if (total === 0) {
		ctx.fillStyle = "#adb5bd";
		ctx.font = "12px 'Segoe UI', sans-serif";
		ctx.fillText("Sin publicaciones", W / 2, H / 2);
		return;
	}

	const barW = 70;
	const maxH = H - 80;
	const maxVal = Math.max(ofertas, demandas, 1);
	const gap = 50;
	const startX = W / 2 - barW - gap / 2;

	// Barra Ofertas
	const hOfertas = Math.round((ofertas / maxVal) * maxH * 0.75);
	const yOfertas = H - 45 - hOfertas;
	ctx.fillStyle = "#0d6efd";
	ctx.beginPath();
	ctx.roundRect(startX, yOfertas, barW, hOfertas, [5, 5, 0, 0]);
	ctx.fill();

	// Barra Demandas
	const hDemandas = Math.round((demandas / maxVal) * maxH * 0.75);
	const yDemandas = H - 45 - hDemandas;
	ctx.fillStyle = "#198754";
	ctx.beginPath();
	ctx.roundRect(startX + barW + gap, yDemandas, barW, hDemandas, [5, 5, 0, 0]);
	ctx.fill();

	// Valores
	ctx.fillStyle = "#212529";
	ctx.font = "bold 16px 'Segoe UI', sans-serif";
	ctx.fillText(ofertas, startX + barW / 2, yOfertas - 6);
	ctx.fillText(demandas, startX + barW + gap + barW / 2, yDemandas - 6);

	// Etiquetas
	ctx.font = "12px 'Segoe UI', sans-serif";
	ctx.fillStyle = "#495057";
	ctx.fillText("Ofertas", startX + barW / 2, H - 22);
	ctx.fillText("Demandas", startX + barW + gap + barW / 2, H - 22);

	// Línea base
	ctx.strokeStyle = "#dee2e6";
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.moveTo(15, H - 45);
	ctx.lineTo(W - 15, H - 45);
	ctx.stroke();
}

// ─────────────────────────────────────────────
// FORMULARIO — NUEVA PUBLICACIÓN
// ─────────────────────────────────────────────

document.getElementById("botonPublicar").addEventListener("click", async function () {
	const titulo = document.getElementById("inputTitulo").value.trim();
	const email = document.getElementById("inputEmail").value.trim();
	const fechaInput = document.getElementById("inputFecha").value;
	const descripcion = document.getElementById("inputDescripcion").value.trim();
	const tipo = document.getElementById("selectTipo").value;
	const mensajeError = document.getElementById("mensajeError");

	// Solo usuarios logueados pueden publicar
	if (!usuarioActivo) {
		mensajeError.textContent = "Debes iniciar sesión para publicar.";
		mensajeError.style.display = "block";
		return;
	}

	if (!titulo) {
		mensajeError.textContent = "El título no puede estar vacío.";
		mensajeError.style.display = "block";
		return;
	}

	mensajeError.style.display = "none";

	// Formatear fecha seleccionada o usar la de hoy
	let fechaFormateada = fechaInput
		? new Date(fechaInput + "T00:00:00").toLocaleDateString("es-ES")
		: new Date().toLocaleDateString("es-ES");

	const nuevaPublicacion = {
		tipo,
		titulo,
		email: email || usuarioActivo.email,
		fecha: fechaFormateada,
		desc: descripcion,
		autor: usuarioActivo.nombre || usuarioActivo.email,
	};

	await agregarPublicacion(nuevaPublicacion);
	await refrescarTodo();

	// Limpiar formulario
	document.getElementById("inputTitulo").value = "";
	document.getElementById("inputEmail").value = "";
	document.getElementById("inputFecha").value = "";
	document.getElementById("inputDescripcion").value = "";
});

// ─────────────────────────────────────────────
// ARRANQUE
// ─────────────────────────────────────────────

init();
