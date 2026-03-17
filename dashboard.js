// dashboard.js
// Lógica de la página principal - muestra ofertas y demandas
// Prompt Claude: "como recorrer un array de objetos en javascript y mostrarlos en el html"

import { appData } from './datos.js';

// Comprobar si hay usuario logueado y mostrarlo en el navbar
var emailUsuario = sessionStorage.getItem('usuarioLogueado');
if (emailUsuario) {
    document.getElementById('userDisplay').innerText = emailUsuario;
}

// Obtenemos los contenedores donde vamos a poner las tarjetas
var contenedorOfertas = document.getElementById('listaOfertas');
var contenedorDemandas = document.getElementById('listaDemandas');

// Recorremos todas las publicaciones y las mostramos en su columna
for (var i = 0; i < appData.publicaciones.length; i++) {

    var publicacion = appData.publicaciones[i];

    // Creamos el HTML de la tarjeta
    var tarjeta = '<div class="card mb-3 shadow-sm ';

    if (publicacion.tipo === 'oferta') {
        tarjeta += 'card-oferta">';
    } else {
        tarjeta += 'card-demanda">';
    }

    tarjeta += '<div class="card-body">';
    tarjeta += '<h5 class="mb-1">' + publicacion.titulo + '</h5>';
    tarjeta += '<p class="small text-muted mb-1">' + publicacion.desc + '</p>';
    tarjeta += '<strong class="small">- ' + publicacion.autor + '</strong>';
    tarjeta += '</div>';
    tarjeta += '</div>';

    // La ponemos en la columna que corresponde
    if (publicacion.tipo === 'oferta') {
        contenedorOfertas.innerHTML += tarjeta;
    } else {
        contenedorDemandas.innerHTML += tarjeta;
    }
}
