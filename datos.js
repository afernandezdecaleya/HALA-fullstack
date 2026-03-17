// datos.js
// Archivo compartido con todos los datos de la aplicación
// Prompt Claude: "como exportar datos en javascript para compartirlos entre archivos"

export var appData = {

    usuarios: [
        {
            id: 1,
            nombre: "Admin",
            email: "admin@test.com",
            password: "123",
            fecha: "10/03/2026",
            tipo: "Ofertante"
        },
        {
            id: 2,
            nombre: "Elena García",
            email: "elena@test.com",
            password: "123",
            fecha: "15/03/2026",
            tipo: "Demandante"
        }
    ],

    publicaciones: [
        {
            id: 1,
            tipo: "oferta",
            titulo: "Oficinista sector logístico",
            desc: "Buscamos una persona con experiencia en gestión de almacén.",
            autor: "José Gutiérrez"
        },
        {
            id: 2,
            tipo: "demanda",
            titulo: "Psicóloga busca empleo",
            desc: "Licenciada en psicología busca su primer empleo.",
            autor: "María Pérez"
        },
        {
            id: 3,
            tipo: "oferta",
            titulo: "Desarrollador web junior",
            desc: "Startup tecnológica busca desarrollador con conocimientos en HTML y JS.",
            autor: "TechStart SL"
        },
        {
            id: 4,
            tipo: "demanda",
            titulo: "Electricista busca trabajo",
            desc: "Oficial de primera con 5 años de experiencia busca empleo.",
            autor: "Carlos Ruiz"
        }
    ]

};
