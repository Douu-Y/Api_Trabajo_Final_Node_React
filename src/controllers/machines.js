const modelo = require('../models/machines');
const { crearControlador } = require('./baseController');
const { ErrorHttp } = require('../utils/error');

const ESTADOS = ['operativa', 'mantenimiento', 'fuera_servicio'];

// estado: opcional en POST (por defecto "operativa"), obligatorio en PUT
const reglas = {
  codigo: { tipo: 'texto', obligatorio: true, max: 20, patron: /^[A-Za-z0-9-]{3,20}$/ },
  nombre: { tipo: 'texto', obligatorio: true, max: 100 },
  tipo: { tipo: 'texto', obligatorio: true, max: 60 },
  marca: { tipo: 'texto', obligatorio: true, max: 60 },
  modelo: { tipo: 'texto', obligatorio: false, max: 60, permiteNull: true },
  estado: { tipo: 'texto', obligatorio: false, obligatorioPut: true, max: 15, valoresPermitidos: ESTADOS },
  fecha_adquisicion: { tipo: 'fecha', obligatorio: false, permiteNull: true },
  ubicacion: { tipo: 'texto', obligatorio: false, max: 80, permiteNull: true },
  imagen: { tipo: 'texto', obligatorio: false, max: 500, permiteNull: true, patron: /^https?:\/\/\S+$/ },
};

function leerFiltros(consulta) {
  const estado = consulta.get('estado');
  if (estado !== null && !ESTADOS.includes(estado)) {
    throw new ErrorHttp(400, 'El filtro estado solo acepta: ' + ESTADOS.join(', '));
  }
  const tipo = (consulta.get('tipo') || '').trim();
  const buscar = (consulta.get('buscar') || '').trim();
  return {
    estado: estado === null ? undefined : estado,
    tipo: tipo === '' ? undefined : tipo,
    buscar: buscar === '' ? undefined : buscar,
  };
}

module.exports = crearControlador({ etiqueta: 'La maquina', modelo, reglas, leerFiltros });