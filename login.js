// login.js
// Lógica de la página de login, registro y recuperación de contraseña
// Prompt Claude: "como verificar usuario y contraseña en javascript buscando en un array de objetos"
// Prompt Claude: "como usar sessionStorage para guardar el usuario logueado y mostrarlo en otras páginas"

import { appData } from './datos.js';

// Comprobamos si ya hay un usuario logueado y lo mostramos en el navbar
var emailGuardado = sessionStorage.getItem('usuarioLogueado');
if (emailGuardado) {
    document.getElementById('userDisplay').innerText = emailGuardado;
}

// Guardamos las tres secciones del HTML en variables
var seccionLogin     = document.getElementById('seccionLogin');
var seccionRegistro  = document.getElementById('seccionRegistro');
var seccionOlvido    = document.getElementById('seccionOlvido');

// Función para mostrar solo una sección y ocultar las demás
function mostrarSoloSeccion(seccionAMostrar) {
    seccionLogin.style.display    = 'none';
    seccionRegistro.style.display = 'none';
    seccionOlvido.style.display   = 'none';

    seccionAMostrar.style.display = 'block';
}

// Al cargar la página mostramos el login por defecto
mostrarSoloSeccion(seccionLogin);


// -----------------------------------------------
// LÓGICA DEL LOGIN
// -----------------------------------------------

document.getElementById('botonIniciarSesion').addEventListener('click', function() {

    var emailIntroducido    = document.getElementById('inputEmail').value;
    var passwordIntroducida = document.getElementById('inputPassword').value;
    var mensajeError        = document.getElementById('mensajeErrorLogin');

    // Buscamos en el array si existe un usuario con ese email y contraseña
    var usuarioEncontrado = null;

    for (var i = 0; i < appData.usuarios.length; i++) {
        var usuarioActual = appData.usuarios[i];

        if (usuarioActual.email === emailIntroducido && usuarioActual.password === passwordIntroducida) {
            usuarioEncontrado = usuarioActual;
        }
    }

    if (usuarioEncontrado !== null) {
        // Guardamos el email en sessionStorage para que el navbar lo muestre en otras páginas
        sessionStorage.setItem('usuarioLogueado', usuarioEncontrado.email);
        document.getElementById('userDisplay').innerText = usuarioEncontrado.email;
        mensajeError.style.display = 'none';
        // Redirigimos al dashboard
        window.location.href = 'index.html';
    } else {
        mensajeError.style.display = 'block';
    }
});

document.getElementById('enlaceRegistro').addEventListener('click', function(evento) {
    evento.preventDefault();
    mostrarSoloSeccion(seccionRegistro);
});

document.getElementById('enlaceOlvidePassword').addEventListener('click', function(evento) {
    evento.preventDefault();
    mostrarSoloSeccion(seccionOlvido);
});


// -----------------------------------------------
// LÓGICA DEL REGISTRO
// -----------------------------------------------

document.getElementById('botonRegistrarse').addEventListener('click', function() {

    var nombre       = document.getElementById('inputNombre').value;
    var email        = document.getElementById('inputEmailRegistro').value;
    var password     = document.getElementById('inputPasswordRegistro').value;
    var tipo         = document.getElementById('selectTipo').value;
    var mensajeError = document.getElementById('mensajeErrorRegistro');
    var mensajeOk    = document.getElementById('mensajeOkRegistro');

    // Comprobamos que no hay campos vacíos
    if (nombre === '' || email === '' || password === '') {
        mensajeError.innerText     = 'Por favor rellena todos los campos.';
        mensajeError.style.display = 'block';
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
        mensajeError.innerText     = 'Ese email ya está registrado.';
        mensajeError.style.display = 'block';
        return;
    }

    // Creamos el objeto con los datos del nuevo usuario
    var nuevoUsuario = {
        id:       appData.usuarios.length + 1,
        nombre:   nombre,
        email:    email,
        password: password,
        tipo:     tipo,
        fecha:    new Date().toLocaleDateString('es-ES')
    };

    // Lo añadimos al array de usuarios
    appData.usuarios.push(nuevoUsuario);

    mensajeError.style.display = 'none';
    mensajeOk.style.display    = 'block';
});

document.getElementById('enlaceVolverLogin').addEventListener('click', function(evento) {
    evento.preventDefault();
    mostrarSoloSeccion(seccionLogin);
});


// -----------------------------------------------
// LÓGICA DE OLVIDÉ CONTRASEÑA
// -----------------------------------------------

document.getElementById('botonRestablecer').addEventListener('click', function() {

    var email         = document.getElementById('inputEmailOlvido').value;
    var passwordNueva = document.getElementById('inputPasswordNueva').value;
    var mensajeError  = document.getElementById('mensajeErrorOlvido');
    var mensajeOk     = document.getElementById('mensajeOkOlvido');

    // Comprobamos que no hay campos vacíos
    if (email === '' || passwordNueva === '') {
        mensajeError.innerText     = 'Por favor rellena todos los campos.';
        mensajeError.style.display = 'block';
        return;
    }

    // Buscamos el usuario por email
    var usuarioEncontrado = null;

    for (var i = 0; i < appData.usuarios.length; i++) {
        if (appData.usuarios[i].email === email) {
            usuarioEncontrado = appData.usuarios[i];
        }
    }

    if (usuarioEncontrado === null) {
        mensajeError.innerText     = 'No existe ningún usuario con ese email.';
        mensajeError.style.display = 'block';
        return;
    }

    // Actualizamos la contraseña del usuario en el array
    usuarioEncontrado.password = passwordNueva;

    mensajeError.style.display = 'none';
    mensajeOk.style.display    = 'block';
});

document.getElementById('enlaceVolverLoginOlvido').addEventListener('click', function(evento) {
    evento.preventDefault();
    mostrarSoloSeccion(seccionLogin);
});
