// almacenaje.js — Módulo central de persistencia
// Usuarios → localStorage (WebStorage)
// Publicaciones y Seleccionados → IndexedDB

const DB_NAME = "halajobs_db";
const DB_VERSION = 2;
const STORE_PUBLICACIONES = "publicaciones";
const STORE_SELECCIONADOS = "seleccionados";

// Clave de WebStorage para usuarios
const LS_USUARIOS = "halajobs_usuarios";

// Datos iniciales (seed)
const USUARIOS_INICIALES = [
	{ id: 1, nombre: "Admin", email: "admin@test.com", password: "123", tipo: "Ofertante", fecha: "10/03/2026" },
	{ id: 2, nombre: "Elena García", email: "elena@test.com", password: "123", tipo: "Demandante", fecha: "15/03/2026" },
];

const PUBLICACIONES_INICIALES = [
	{
		id: 1,
		tipo: "oferta",
		titulo: "Oficinista sector logístico",
		email: "jose@test.com",
		fecha: "10/03/2026",
		desc: "Buscamos una persona con experiencia en gestión de almacén.",
		autor: "José Gutiérrez",
	},
	{
		id: 2,
		tipo: "demanda",
		titulo: "Psicóloga busca empleo",
		email: "maria@test.com",
		fecha: "12/03/2026",
		desc: "Licenciada en psicología busca su primer empleo.",
		autor: "María Pérez",
	},
	{
		id: 3,
		tipo: "oferta",
		titulo: "Desarrollador web junior",
		email: "tech@test.com",
		fecha: "14/03/2026",
		desc: "Startup tecnológica busca desarrollador con conocimientos en HTML y JS.",
		autor: "TechStart SL",
	},
	{
		id: 4,
		tipo: "demanda",
		titulo: "Electricista busca trabajo",
		email: "carlos@test.com",
		fecha: "15/03/2026",
		desc: "Oficial de primera con 5 años de experiencia busca empleo.",
		autor: "Carlos Ruiz",
	},
];

// ─────────────────────────────────────────────
// APERTURA DE LA BASE DE DATOS (IndexedDB)
// ─────────────────────────────────────────────

function abrirDB() {
	return new Promise((resolve, reject) => {
		const solicitud = indexedDB.open(DB_NAME, DB_VERSION);

		solicitud.onupgradeneeded = function (evento) {
			const db = evento.target.result;

			// if (!db.objectStoreNames.contains(STORE_USUARIOS)) {
			// 	const storeUsuarios = db.createObjectStore(STORE_USUARIOS, { keyPath: "id", autoIncrement: true });
			// 	storeUsuarios.createIndex("email", "email", { unique: true });
			// }

			if (!db.objectStoreNames.contains(STORE_PUBLICACIONES)) {
				db.createObjectStore(STORE_PUBLICACIONES, { keyPath: "id", autoIncrement: true });
			}

			// Store de seleccionados para el dashboard
			if (!db.objectStoreNames.contains(STORE_SELECCIONADOS)) {
				db.createObjectStore(STORE_SELECCIONADOS, { keyPath: "id" });
			}
		};

		solicitud.onsuccess = function (evento) {
			resolve(evento.target.result);
		};

		solicitud.onerror = function (evento) {
			reject("Error abriendo IndexedDB: " + evento.target.errorCode);
		};
	});
}

// ─────────────────────────────────────────────
// INICIALIZACIÓN CON DATOS SEED
// ─────────────────────────────────────────────

export async function inicializarDB() {
	// const usuarios = await obtenerTodosUsuarios();
	// if (usuarios.length === 0) {
	// 	const db = await abrirDB();
	// 	for (const u of USUARIOS_INICIALES) {
	// 		await _insertarConId(db, STORE_USUARIOS, u);
	// 	}
	// }
	// Usuarios en localStorage
	if (_getUsuariosLS().length === 0) {
		_setUsuariosLS(USUARIOS_INICIALES);
	}

	// Publicaciones en IndexedDB
	const publicaciones = await obtenerTodasPublicaciones();
	if (publicaciones.length === 0) {
		const db = await abrirDB();
		for (const p of PUBLICACIONES_INICIALES) {
			await _insertarConId(db, STORE_PUBLICACIONES, p);
		}
	}
}

function _insertarConId(db, storeName, objeto) {
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeName, "readwrite");
		const store = tx.objectStore(storeName);
		const req = store.put(objeto);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

// ─────────────────────────────────────────────
// CRUD — USUARIOS (WebStorage / localStorage)
// ─────────────────────────────────────────────

function _getUsuariosLS() {
	const data = localStorage.getItem(LS_USUARIOS);
	return data ? JSON.parse(data) : [];
}

function _setUsuariosLS(usuarios) {
	localStorage.setItem(LS_USUARIOS, JSON.stringify(usuarios));
}

export function obtenerTodosUsuarios() {
	return Promise.resolve(_getUsuariosLS());
}

export function obtenerUsuarioPorEmail(email) {
	const usuarios = _getUsuariosLS();
	return Promise.resolve(usuarios.find((u) => u.email === email) || null);
}

export function agregarUsuario(usuario) {
	const usuarios = _getUsuariosLS();
	const nuevoId = usuarios.length > 0 ? Math.max(...usuarios.map((u) => u.id)) + 1 : 1;
	const nuevo = { ...usuario, id: nuevoId };
	usuarios.push(nuevo);
	_setUsuariosLS(usuarios);
	return Promise.resolve(nuevoId);
}

export function eliminarUsuario(id) {
	const usuarios = _getUsuariosLS();
	_setUsuariosLS(usuarios.filter((u) => u.id !== id));
	return Promise.resolve();
}

export function actualizarPasswordUsuario(email, nuevaPassword) {
	const usuarios = _getUsuariosLS();
	const idx = usuarios.findIndex((u) => u.email === email);
	if (idx === -1) return Promise.reject(new Error("Usuario no encontrado"));
	usuarios[idx].password = nuevaPassword;
	_setUsuariosLS(usuarios);
	return Promise.resolve();
}

// ─────────────────────────────────────────────
// CRUD — PUBLICACIONES (IndexedDB)
// ─────────────────────────────────────────────

export async function obtenerTodasPublicaciones() {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PUBLICACIONES, "readonly");
		const store = tx.objectStore(STORE_PUBLICACIONES);
		const req = store.getAll();
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

export async function agregarPublicacion(publicacion) {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PUBLICACIONES, "readwrite");
		const store = tx.objectStore(STORE_PUBLICACIONES);
		const { id, ...pubSinId } = publicacion;
		const req = store.add(pubSinId);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

export async function eliminarPublicacion(id) {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PUBLICACIONES, "readwrite");
		const store = tx.objectStore(STORE_PUBLICACIONES);
		const req = store.delete(id);
		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error);
	});
}

// ─────────────────────────────────────────────
// CRUD — SELECCIONADOS DEL DASHBOARD (IndexedDB)
// ─────────────────────────────────────────────

export async function obtenerSeleccionados() {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_SELECCIONADOS, "readonly");
		const store = tx.objectStore(STORE_SELECCIONADOS);
		const req = store.getAll();
		req.onsuccess = () => resolve(req.result.map((r) => r.id));
		req.onerror = () => reject(req.error);
	});
}

export async function agregarSeleccionado(id) {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_SELECCIONADOS, "readwrite");
		const store = tx.objectStore(STORE_SELECCIONADOS);
		const req = store.put({ id });
		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error);
	});
}

export async function quitarSeleccionado(id) {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_SELECCIONADOS, "readwrite");
		const store = tx.objectStore(STORE_SELECCIONADOS);
		const req = store.delete(id);
		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error);
	});
}

// ─────────────────────────────────────────────
// SESIÓN — localStorage (solo email del usuario activo)
// ─────────────────────────────────────────────

// Autentica al usuario y guarda la sesión en localStorage. Devuelve true/false.
export async function loguearUsuario(email, password) {
	const usuario = await obtenerUsuarioPorEmail(email);
	if (usuario && usuario.password === password) {
		localStorage.setItem("usuarioActivo", usuario.email);
		return true;
	}
	return false;
}

export function cerrarSesion() {
	localStorage.removeItem("usuarioActivo");
}

// Devuelve el email del usuario activo o null
export function obtenerUsuarioActivo() {
	return localStorage.getItem("usuarioActivo");
}
