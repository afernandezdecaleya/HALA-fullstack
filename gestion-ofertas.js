// gestion-ofertas.js
// Lógica de la página de gestión de ofertas y demandas
// Prompt Claude: "como añadir y borrar elementos de un array en javascript y actualizar la tabla del html"

import { appData } from './datos.js';

// Comprobar si hay usuario logueado y mostrarlo en el navbar
var emailUsuario = sessionStorage.getItem('usuarioLogueado');
if (emailUsuario) {
    document.getElementById('userDisplay').innerText = emailUsuario;
}

// Función que dibuja la tabla con todas las publicaciones
function dibujarTablaPublicaciones() {

    var tbody = document.getElementById('tablaPublicaciones');
    tbody.innerHTML = '';

    for (var i = 0; i < appData.publicaciones.length; i++) {

        var publicacion = appData.publicaciones[i];

        var fila = '<tr>';
        fila += '<td>' + publicacion.tipo.toUpperCase() + '</td>';
        fila += '<td>' + publicacion.titulo + '</td>';
        fila += '<td>' + publicacion.autor + '</td>';
        fila += '<td><button class="btn btn-danger btn-sm" onclick="borrarPublicacion(' + i + ')">Borrar</button></td>';
        fila += '</tr>';

        tbody.innerHTML += fila;
    }
}

// Función para borrar una publicación del array por su posición
// La ponemos en window para que el onclick del HTML pueda encontrarla
window.borrarPublicacion = function(posicion) {
    appData.publicaciones.splice(posicion, 1);
    dibujarTablaPublicaciones();
};

// Evento del botón publicar
document.getElementById('botonPublicar').addEventListener('click', function() {

    var titulo = document.getElementById('inputTitulo').value;
    var descripcion = document.getElementById('inputDescripcion').value;
    var tipo = document.getElementById('selectTipo').value;

    // Comprobamos que el título no esté vacío
    if (titulo === '') {
        alert('El título no puede estar vacío.');
        return;
    }

    // Cogemos el nombre del usuario logueado o ponemos Anónimo
    var autor = 'Anónimo';
    if (emailUsuario) {
        autor = emailUsuario;
    }

    // Creamos el objeto de la nueva publicación
    var nuevaPublicacion = {
        id: appData.publicaciones.length + 1,
        tipo: tipo,
        titulo: titulo,
        desc: descripcion,
        autor: autor
    };

    // Lo añadimos al array y actualizamos la tabla
    appData.publicaciones.push(nuevaPublicacion);
    dibujarTablaPublicaciones();

    // Limpiamos el formulario
    document.getElementById('inputTitulo').value = '';
    document.getElementById('inputDescripcion').value = '';
});

// Dibujamos la tabla al cargar la página
dibujarTablaPublicaciones();
