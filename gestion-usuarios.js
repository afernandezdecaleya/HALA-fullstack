// gestion-usuarios.js
// Lógica de la página de gestión de usuarios
// Prompt Claude: "como mostrar datos de un array en una tabla html con javascript"
// Prompt Claude: "como borrar un elemento de un array por su posicion con splice"

import { appData } from './datos.js';

// Comprobar si hay usuario logueado y mostrarlo en el navbar
var emailUsuario = sessionStorage.getItem('usuarioLogueado');
if (emailUsuario) {
    document.getElementById('userDisplay').innerText = emailUsuario;
}

// Función que dibuja la tabla con todos los usuarios
function dibujarTablaUsuarios() {

    var tbody = document.getElementById('tablaUsuarios');
    tbody.innerHTML = '';

    for (var i = 0; i < appData.usuarios.length; i++) {

        var usuario = appData.usuarios[i];

        var fila = '<tr>';
        fila += '<td>' + usuario.nombre + '</td>';
        fila += '<td>' + usuario.email + '</td>';
        fila += '<td>' + usuario.tipo + '</td>';
        fila += '<td>' + usuario.fecha + '</td>';
        fila += '<td><button class="btn btn-danger btn-sm" onclick="borrarUsuario(' + i + ')">Dar de baja</button></td>';
        fila += '</tr>';

        tbody.innerHTML += fila;
    }
}

// Función para borrar un usuario del array por su posición
// La ponemos en window para que el onclick del HTML pueda encontrarla
window.borrarUsuario = function(posicion) {
    appData.usuarios.splice(posicion, 1);
    dibujarTablaUsuarios();
};

// Evento del botón añadir usuario
document.getElementById('botonAnadirUsuario').addEventListener('click', function() {

    var nombre = document.getElementById('inputNombre').value;
    var email = document.getElementById('inputEmail').value;
    var password = document.getElementById('inputPassword').value;
    var tipo = document.getElementById('selectTipo').value;
    var mensajeError = document.getElementById('mensajeErrorUsuario');
    var mensajeOk = document.getElementById('mensajeOkUsuario');

    // Comprobamos que no hay campos vacíos
    if (nombre === '' || email === '' || password === '') {
        mensajeError.innerText = 'Por favor rellena todos los campos.';
        mensajeError.style.display = 'block';
        mensajeOk.style.display = 'none';
        return;
    }

    // Comprobamos que el email no está ya registrado
    var emailYaExiste = false;

    for (var i = 0; i < appData.usuarios.length; i++) {
        if (appData.usuarios[i].email === email) {
            emailYaExiste = true;
        }
    }

    if (emailYaExiste === true) {
        mensajeError.innerText = 'Ese email ya está registrado.';
        mensajeError.style.display = 'block';
        mensajeOk.style.display = 'none';
        return;
    }

    // Creamos el objeto con los datos del nuevo usuario
    var nuevoUsuario = {
        id: appData.usuarios.length + 1,
        nombre: nombre,
        email: email,
        password: password,
        tipo: tipo,
        fecha: new Date().toLocaleDateString('es-ES')
    };

    // Lo añadimos al array y actualizamos la tabla
    appData.usuarios.push(nuevoUsuario);
    dibujarTablaUsuarios();

    // Limpiamos el formulario y mostramos mensaje de éxito
    document.getElementById('inputNombre').value = '';
    document.getElementById('inputEmail').value = '';
    document.getElementById('inputPassword').value = '';
    mensajeError.style.display = 'none';
    mensajeOk.style.display = 'block';
});

// Dibujamos la tabla al cargar la página
dibujarTablaUsuarios();
