const modelo = require('../models/products');
const modeloCategorias = require('../models/categories');
const { crearControlador } = require('./baseController');
const { ErrorHttp } = require('../utils/error');
const { leerFiltroEntero, leerFiltroBooleano } = require('../utils/validations');

const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'UNICA'];

const reglas = {
  sku: { tipo: 'texto', obligatorio: true, max: 30, patron: /^[A-Za-z0-9-]{3,30}$/ },
  nombre: { tipo: 'texto', obligatorio: true, max: 120 },
  descripcion: { tipo: 'texto', obligatorio: false, max: 255, permiteNull: true },
  talla: { tipo: 'texto', obligatorio: true, max: 6, valoresPermitidos: TALLAS },
  precio: { tipo: 'entero', obligatorio: true, minimo: 0 }, // pesos COP
  stock: { tipo: 'entero', obligatorio: true, minimo: 0 },
  categoria_id: { tipo: 'entero', obligatorio: true, minimo: 1 },
  imagen: { tipo: 'texto', obligatorio: false, max: 500, permiteNull: true, patron: /^https?:\/\/\S+$/ },
};

// La categoria debe existir (si no, 400)
async function validarReferencias(datos) {
  if (datos.categoria_id !== undefined) {
    const categoria = await modeloCategorias.buscarPorId(datos.categoria_id);
    if (categoria === null) {
      throw new ErrorHttp(400, 'La categoria indicada no existe');
    }
  }
}

function leerFiltros(consulta) {
  const buscar = (consulta.get('buscar') || '').trim();
  const talla = (consulta.get('talla') || '').trim().toUpperCase();
  if (talla !== '' && !TALLAS.includes(talla)) {
    throw new ErrorHttp(400, 'El filtro talla solo acepta: ' + TALLAS.join(', '));
  }
  return {
    categoria: leerFiltroEntero(consulta, 'categoria'),
    talla: talla === '' ? undefined : talla,
    disponibles: leerFiltroBooleano(consulta, 'disponibles'),
    buscar: buscar === '' ? undefined : buscar,
  };
}

module.exports = crearControlador({ etiqueta: 'El producto', modelo, reglas, leerFiltros, validarReferencias });