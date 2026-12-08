const modelo = require('../models/categories');
const { crearControlador } = require('./baseController');

const reglas = {
  nombre: { tipo: 'texto', obligatorio: true, max: 60 },
  descripcion: { tipo: 'texto', obligatorio: false, max: 255, permiteNull: true },
};

module.exports = crearControlador({ etiqueta: 'La categoria', modelo, reglas });