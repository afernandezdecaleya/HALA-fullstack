// dashboard.js — Panel principal: tarjetas de ofertas/demandas con drag & drop
// Usa IndexedDB a través del módulo almacenaje.js

import {
	inicializarDB,
	obtenerTodasPublicaciones,
	obtenerUsuarioActivo,
} from "./almacenaje.js";

// ─────────────────────────────────────────────
// EVENTO DOMContentLoaded
// ─────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", async function () {
	await inicializarDB();

	// Mostrar usuario activo en navbar
	const email = obtenerUsuarioActivo();
	document.getElementById("usuarioActivo").innerText = email ? email : "-no login-";

	// Cargar publicaciones
	const publicaciones = await obtenerTodasPublicaciones();
	mostrarPublicaciones(publicaciones);

	// Activar zona de selección como drop zone
	activarDropZone(document.getElementById("zonaSeleccion"));

	// Botones de filtro
	document.getElementById("filtroTodos").addEventListener("click", async () => {
		const pubs = await obtenerTodasPublicaciones();
		mostrarPublicaciones(pubs);
		setFiltroActivo("filtroTodos");
	});

	document.getElementById("filtroOfertas").addEventListener("click", async () => {
		const pubs = await obtenerTodasPublicaciones();
		mostrarPublicaciones(pubs.filter((p) => p.tipo === "oferta"));
		setFiltroActivo("filtroOfertas");
	});

	document.getElementById("filtroDemandas").addEventListener("click", async () => {
		const pubs = await obtenerTodasPublicaciones();
		mostrarPublicaciones(pubs.filter((p) => p.tipo === "demanda"));
		setFiltroActivo("filtroDemandas");
	});
});

// ─────────────────────────────────────────────
// RENDER DE TARJETAS
// ─────────────────────────────────────────────

function mostrarPublicaciones(publicaciones) {
	const contenedorOfertas = document.getElementById("listaOfertas");
	const contenedorDemandas = document.getElementById("listaDemandas");

	contenedorOfertas.innerHTML = "";
	contenedorDemandas.innerHTML = "";

	publicaciones.forEach((pub) => {
		const tarjeta = crearTarjeta(pub);
		if (pub.tipo === "oferta") {
			contenedorOfertas.appendChild(tarjeta);
		} else {
			contenedorDemandas.appendChild(tarjeta);
		}
	});

	// Activar drag & drop en las dos columnas
	activarDropZone(contenedorOfertas);
	activarDropZone(contenedorDemandas);
}

function crearTarjeta(pub) {
	const div = document.createElement("div");
	div.className = `card mb-3 shadow-sm ${pub.tipo === "oferta" ? "card-oferta" : "card-demanda"}`;
	div.setAttribute("draggable", "true");
	div.dataset.id = pub.id;

	div.innerHTML = `
		<div class="card-body">
			<h5 class="mb-1">${pub.titulo}</h5>
			<p class="small text-muted mb-1">${pub.desc}</p>
			<strong class="small">— ${pub.autor}</strong>
		</div>
	`;

	div.addEventListener("dragstart", onDragStart);
	div.addEventListener("dragend", onDragEnd);

	return div;
}

// ─────────────────────────────────────────────
// DRAG & DROP
// ─────────────────────────────────────────────

let elementoArrastrado = null;

function onDragStart(e) {
	elementoArrastrado = this;
	this.classList.add("dragging");
	e.dataTransfer.effectAllowed = "move";
	e.dataTransfer.setData("text/plain", this.dataset.id);
}

function onDragEnd() {
	this.classList.remove("dragging");
	elementoArrastrado = null;
	document.querySelectorAll(".drag-over").forEach((z) => z.classList.remove("drag-over"));
}

function activarDropZone(zona) {
	zona.addEventListener("dragover", function (e) {
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
		this.classList.add("drag-over");
	});

	zona.addEventListener("dragleave", function () {
		this.classList.remove("drag-over");
	});

	zona.addEventListener("drop", function (e) {
		e.preventDefault();
		this.classList.remove("drag-over");
		if (elementoArrastrado && elementoArrastrado.parentNode !== this) {
			this.appendChild(elementoArrastrado);
		}
	});
}

// ─────────────────────────────────────────────
// FILTROS
// ─────────────────────────────────────────────

function setFiltroActivo(id) {
	["filtroTodos", "filtroOfertas", "filtroDemandas"].forEach((btnId) => {
		document.getElementById(btnId)?.classList.remove("active");
	});
	document.getElementById(id)?.classList.add("active");
}
