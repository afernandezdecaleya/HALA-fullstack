// datos.js
export const appData = {
	usuarios: [
		{ id: 1, nombre: "Admin", email: "admin@test.com", password: "123", fecha: "10/03/2026", tipo: "Ofertante" },
		{ id: 2, nombre: "Elena García", email: "elena@test.com", password: "123", fecha: "15/03/2026", tipo: "Demandante" },
	],
	publicaciones: [
		{
			id: 1,
			tipo: "oferta",
			titulo: "Oficinista sector logístico",
			desc: "Buscamos un programador con 3 años de experiencia.",
			autor: "José Gutiérrez",
			color: "primary",
		},
		{
			id: 2,
			tipo: "demanda",
			titulo: "Psicóloga busca empleo",
			desc: "Licenciada en psicología busca su primer empleo.",
			autor: "María Pérez",
			color: "success",
		},
	],
	usuarioLogueado: null,
};
