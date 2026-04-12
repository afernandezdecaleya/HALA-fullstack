// dashboard.js — Panel principal: tarjetas de ofertas/demandas con drag & drop
// Usa IndexedDB a través del módulo almacenaje.js

import {
	inicializarDB,
	obtenerTodasPublicaciones,
	obtenerUsuarioActivo,
	obtenerSeleccionados,
	agregarSeleccionado,
	quitarSeleccionado,
} from "./almacenaje.js";

let elementoArrastrado = null;
let filtroActual = "todos";

// ─────────────────────────────────────────────
// EVENTO DOMContentLoaded
// ─────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", async function () {
	await inicializarDB();

	// Mostrar usuario activo en navbar
	const email = obtenerUsuarioActivo();
	document.getElementById("usuarioActivo").innerText = email ? email : "-no login-";

	// Configurar zonas de drop una sola vez
	activarDropZone(document.getElementById("listaOfertas"));
	activarDropZone(document.getElementById("listaDemandas"));
	activarDropZone(document.getElementById("zonaSeleccion"));

	// Renderizar tarjetas iniciales
	await renderizarDashboard();

	// Botones de filtro
	document.getElementById("filtroTodos").addEventListener("click", async () => {
		filtroActual = "todos";
		setFiltroActivo("filtroTodos");
		await renderizarDashboard();
	});

	document.getElementById("filtroOfertas").addEventListener("click", async () => {
		filtroActual = "oferta";
		setFiltroActivo("filtroOfertas");
		await renderizarDashboard();
	});

	document.getElementById("filtroDemandas").addEventListener("click", async () => {
		filtroActual = "demanda";
		setFiltroActivo("filtroDemandas");
		await renderizarDashboard();
	});
});

// ─────────────────────────────────────────────
// RENDER DE TARJETAS
// ─────────────────────────────────────────────

async function renderizarDashboard() {
	const todasPubs = await obtenerTodasPublicaciones();
	const seleccionadosIds = await obtenerSeleccionados();

	const contenedorOfertas = document.getElementById("listaOfertas");
	const contenedorDemandas = document.getElementById("listaDemandas");
	const zonaSeleccion = document.getElementById("zonaSeleccion");

	contenedorOfertas.innerHTML = "";
	contenedorDemandas.innerHTML = "";
	zonaSeleccion.innerHTML = "";

	todasPubs.forEach((pub) => {
		const tarjeta = crearTarjeta(pub);

		// Si estaba seleccionado, va a la zona de selección independientemente del filtro
		if (seleccionadosIds.includes(pub.id)) {
			zonaSeleccion.appendChild(tarjeta);
			return;
		}

		// Aplicar filtro a las columnas principales
		if (filtroActual !== "todos" && pub.tipo !== filtroActual) return;

		if (pub.tipo === "oferta") {
			contenedorOfertas.appendChild(tarjeta);
		} else {
			contenedorDemandas.appendChild(tarjeta);
		}
	});
	// Activar drag & drop en las dos columnas
	// activarDropZone(contenedorOfertas);
	// activarDropZone(contenedorDemandas);
}

function crearTarjeta(pub) {
	const div = document.createElement("div");
	div.className = `card mb-3 shadow-sm ${pub.tipo === "oferta" ? "card-oferta" : "card-demanda"}`;
	div.setAttribute("draggable", "true");
	div.dataset.id = String(pub.id);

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
// let elementoArrastrado = null;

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

	zona.addEventListener("drop", async function (e) {
		e.preventDefault();
		this.classList.remove("drag-over");

		if (elementoArrastrado && elementoArrastrado.parentNode !== this) {
			const id = parseInt(elementoArrastrado.dataset.id);
			this.appendChild(elementoArrastrado);

			// Persistir selección en IndexedDB
			if (this.id === "zonaSeleccion") {
				await agregarSeleccionado(id);
			} else {
				await quitarSeleccionado(id);
			}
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
