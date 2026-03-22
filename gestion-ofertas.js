import { appData } from "./datos.js";

const userDisplay = document.getElementById("userDisplay");
const botonPublicar = document.getElementById("botonPublicar");
const inputTitulo = document.getElementById("inputTitulo");
const inputDescripcion = document.getElementById("inputDescripcion");
const selectTipo = document.getElementById("selectTipo");
const tablaPublicaciones = document.getElementById("tablaPublicaciones");

// Leer el valor guardado en sesión
const emailUsuario = sessionStorage.getItem("usuarioLogueado");

// Buscar si ese email existe realmente en el array de usuarios
const usuarioValido = appData.usuarios.find(
	(usuario) => usuario.email === emailUsuario
);

// Definir si puede publicar o no
const puedePublicar = !!usuarioValido;

// Mostrar en navbar el usuario real o Invitado
if (usuarioValido) {
	userDisplay.textContent = usuarioValido.email;
} else {
	userDisplay.textContent = "Invitado";
}

// Función para mostrar todas las publicaciones en la tabla
function mostrarPublicaciones() {
	tablaPublicaciones.innerHTML = "";

	appData.publicaciones.forEach((publicacion) => {
		const fila = document.createElement("tr");

		const celdaTipo = document.createElement("td");
		celdaTipo.textContent = publicacion.tipo.toUpperCase();

		const celdaTitulo = document.createElement("td");
		celdaTitulo.textContent = publicacion.titulo;

		const celdaAutor = document.createElement("td");
		celdaAutor.textContent = publicacion.autor;

		const celdaAccion = document.createElement("td");
		const botonBorrar = document.createElement("button");
		botonBorrar.className = "btn btn-danger btn-sm";
		botonBorrar.textContent = "Borrar";

		botonBorrar.addEventListener("click", () => {
			borrarPublicacion(publicacion.id);
		});

		celdaAccion.appendChild(botonBorrar);

		fila.appendChild(celdaTipo);
		fila.appendChild(celdaTitulo);
		fila.appendChild(celdaAutor);
		fila.appendChild(celdaAccion);

		tablaPublicaciones.appendChild(fila);
	});
}

// Función para borrar una publicación por id
function borrarPublicacion(id) {
	appData.publicaciones = appData.publicaciones.filter(
		(publicacion) => publicacion.id !== id
	);

	mostrarPublicaciones();
}

// Evento del botón publicar
botonPublicar.addEventListener("click", function () {
	const titulo = inputTitulo.value.trim();
	const descripcion = inputDescripcion.value.trim();
	const tipo = selectTipo.value;

	// Escenario 1: invitado no puede publicar
	if (!puedePublicar) {
		alert("Debes iniciar sesión con un usuario válido para publicar ofertas o demandas.");
		return;
	}

	// Validación del título
	if (titulo === "") {
		alert("El título no puede estar vacío.");
		return;
	}

	// Crear publicación
	const nuevaPublicacion = {
		id: Date.now(),
		tipo: tipo,
		titulo: titulo,
		desc: descripcion,
		autor: usuarioValido.email,
	};

	// Guardar publicación y refrescar tabla
	appData.publicaciones.push(nuevaPublicacion);
	mostrarPublicaciones();

	// Limpiar formulario
	inputTitulo.value = "";
	inputDescripcion.value = "";
});

// Dibujar tabla al cargar la página
mostrarPublicaciones();
