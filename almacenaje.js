// almacenaje.js — Módulo central de persistencia con IndexedDB
// Todas las operaciones CRUD de la aplicación pasan por aquí

const DB_NAME = "halajobs_db";
const DB_VERSION = 1;
const STORE_USUARIOS = "usuarios";
const STORE_PUBLICACIONES = "publicaciones";

// Datos iniciales (seed)
const USUARIOS_INICIALES = [
	{ id: 1, nombre: "Admin", email: "admin@test.com", password: "123", tipo: "Ofertante", fecha: "10/03/2026" },
	{ id: 2, nombre: "Elena García", email: "elena@test.com", password: "123", tipo: "Demandante", fecha: "15/03/2026" },
];

const PUBLICACIONES_INICIALES = [
	{ id: 1, tipo: "oferta", titulo: "Oficinista sector logístico", email: "jose@test.com", fecha: "10/03/2026", desc: "Buscamos una persona con experiencia en gestión de almacén.", autor: "José Gutiérrez" },
	{ id: 2, tipo: "demanda", titulo: "Psicóloga busca empleo", email: "maria@test.com", fecha: "12/03/2026", desc: "Licenciada en psicología busca su primer empleo.", autor: "María Pérez" },
	{ id: 3, tipo: "oferta", titulo: "Desarrollador web junior", email: "tech@test.com", fecha: "14/03/2026", desc: "Startup tecnológica busca desarrollador con conocimientos en HTML y JS.", autor: "TechStart SL" },
	{ id: 4, tipo: "demanda", titulo: "Electricista busca trabajo", email: "carlos@test.com", fecha: "15/03/2026", desc: "Oficial de primera con 5 años de experiencia busca empleo.", autor: "Carlos Ruiz" },
];

// ─────────────────────────────────────────────
// APERTURA DE LA BASE DE DATOS
// ─────────────────────────────────────────────

function abrirDB() {
	return new Promise((resolve, reject) => {
		const solicitud = indexedDB.open(DB_NAME, DB_VERSION);

		solicitud.onupgradeneeded = function (evento) {
			const db = evento.target.result;

			if (!db.objectStoreNames.contains(STORE_USUARIOS)) {
				const storeUsuarios = db.createObjectStore(STORE_USUARIOS, { keyPath: "id", autoIncrement: true });
				storeUsuarios.createIndex("email", "email", { unique: true });
			}

			if (!db.objectStoreNames.contains(STORE_PUBLICACIONES)) {
				db.createObjectStore(STORE_PUBLICACIONES, { keyPath: "id", autoIncrement: true });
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
	const usuarios = await obtenerTodosUsuarios();
	if (usuarios.length === 0) {
		const db = await abrirDB();
		for (const u of USUARIOS_INICIALES) {
			await _insertarConId(db, STORE_USUARIOS, u);
		}
	}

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
// CRUD — USUARIOS
// ─────────────────────────────────────────────

export async function obtenerTodosUsuarios() {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_USUARIOS, "readonly");
		const store = tx.objectStore(STORE_USUARIOS);
		const req = store.getAll();
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

export async function obtenerUsuarioPorEmail(email) {
	const usuarios = await obtenerTodosUsuarios();
	return usuarios.find((u) => u.email === email) || null;
}

export async function agregarUsuario(usuario) {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_USUARIOS, "readwrite");
		const store = tx.objectStore(STORE_USUARIOS);
		const { id, ...usuarioSinId } = usuario;
		const req = store.add(usuarioSinId);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

export async function eliminarUsuario(id) {
	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_USUARIOS, "readwrite");
		const store = tx.objectStore(STORE_USUARIOS);
		const req = store.delete(id);
		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error);
	});
}

export async function actualizarPasswordUsuario(email, nuevaPassword) {
	const usuario = await obtenerUsuarioPorEmail(email);
	if (!usuario) throw new Error("Usuario no encontrado");
	usuario.password = nuevaPassword;

	const db = await abrirDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_USUARIOS, "readwrite");
		const store = tx.objectStore(STORE_USUARIOS);
		const req = store.put(usuario);
		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error);
	});
}

// ─────────────────────────────────────────────
// CRUD — PUBLICACIONES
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
