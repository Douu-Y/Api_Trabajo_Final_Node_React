const modelo = require('../models/users');
const { crearControlador } = require('./baseController');
const { ErrorHttp } = require('../utils/error');
const { leerFiltroBooleano } = require('../utils/validations');

const ROLES = ['admin', 'cliente'];

// rol y activo: opcionales en POST, obligatorios en PUT
const reglas = {
  nombres: { tipo: 'texto', obligatorio: true, max: 80 },
  apellidos: { tipo: 'texto', obligatorio: true, max: 80 },
  email: { tipo: 'texto', obligatorio: true, max: 120, patron: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { tipo: 'texto', obligatorio: true, max: 72, patron: /^.{8,72}$/ }, // bcrypt lee max 72 bytes
  rol: { tipo: 'texto', obligatorio: false, obligatorioPut: true, max: 10, valoresPermitidos: ROLES },
  activo: { tipo: 'booleano', obligatorio: false, obligatorioPut: true, porDefecto: true },
};

function leerFiltros(consulta) {
  const rol = consulta.get('rol');
  if (rol !== null && !ROLES.includes(rol)) {
    throw new ErrorHttp(400, 'El filtro rol solo acepta: ' + ROLES.join(', '));
  }
  return {
    rol: rol === null ? undefined : rol,
    activo: leerFiltroBooleano(consulta, 'activo'),
  };
}

module.exports = crearControlador({ etiqueta: 'El usuario', modelo, reglas, leerFiltros });