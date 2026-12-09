const pool = require('../config/db');
const { actualizarCampos } = require('./updateFields');

const COLUMNAS_ESCRIBIBLES = ['codigo', 'nombre', 'tipo', 'marca', 'modelo', 'estado', 'fecha_adquisicion', 'ubicacion', 'imagen'];

const CONSULTA_MAQUINAS =
  'SELECT id, codigo, nombre, tipo, marca, modelo, estado, fecha_adquisicion, ubicacion, imagen FROM maquinas';

// Filtros: estado, tipo y buscar (todos opcionales)
async function listar(filtros) {
  const condiciones = [];
  const parametros = [];

  if (filtros.estado !== undefined) {
    condiciones.push('maquinas.estado = ?');
    parametros.push(filtros.estado);
  }
  if (filtros.tipo !== undefined) {
    condiciones.push('maquinas.tipo = ?');
    parametros.push(filtros.tipo);
  }
  if (filtros.buscar) {
    condiciones.push('(maquinas.nombre LIKE ? OR maquinas.codigo LIKE ? OR maquinas.marca LIKE ?)');
    parametros.push('%' + filtros.buscar + '%', '%' + filtros.buscar + '%', '%' + filtros.buscar + '%');
  }

  const donde = condiciones.length > 0 ? ' WHERE ' + condiciones.join(' AND ') : '';
  const [filas] = await pool.query(CONSULTA_MAQUINAS + donde + ' ORDER BY maquinas.id', parametros);
  return filas;
}

async function buscarPorId(id) {
  const [filas] = await pool.query(CONSULTA_MAQUINAS + ' WHERE maquinas.id = ?', [id]);
  return filas[0] || null;
}

async function crear(datos) {
  const [resultado] = await pool.query(
    `INSERT INTO maquinas (codigo, nombre, tipo, marca, modelo, estado, fecha_adquisicion, ubicacion, imagen)
     VALUES (?, ?, ?, ?, ?, COALESCE(?, 'operativa'), ?, ?, ?)`,
    [datos.codigo, datos.nombre, datos.tipo, datos.marca, datos.modelo, datos.estado, datos.fecha_adquisicion, datos.ubicacion, datos.imagen]
  );
  return resultado.insertId;
}

async function actualizar(id, datos) {
  await actualizarCampos(pool, 'maquinas', COLUMNAS_ESCRIBIBLES, id, datos);
}

async function eliminar(id) {
  await pool.query('DELETE FROM maquinas WHERE id = ?', [id]);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };