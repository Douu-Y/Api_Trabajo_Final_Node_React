const pool = require('../config/db');
const { actualizarCampos } = require('./updateFields');

const COLUMNAS_ESCRIBIBLES = ['nombre', 'descripcion', 'imagen'];

async function listar() {
  const [filas] = await pool.query('SELECT id, nombre, descripcion, imagen FROM categorias ORDER BY id');
  return filas;
}

async function buscarPorId(id) {
  const [filas] = await pool.query('SELECT id, nombre, descripcion, imagen FROM categorias WHERE id = ?', [id]);
  return filas[0] || null;
}

async function crear(datos) {
  const [resultado] = await pool.query('INSERT INTO categorias (nombre, descripcion, imagen) VALUES (?, ?, ?)', [
    datos.nombre,
    datos.descripcion,
    datos.imagen,
  ]);
  return resultado.insertId;
}

// Sirve para PUT (todos los campos) y para PATCH (solo los enviados)
async function actualizar(id, datos) {
  await actualizarCampos(pool, 'categorias', COLUMNAS_ESCRIBIBLES, id, datos);
}

async function eliminar(id) {
  await pool.query('DELETE FROM categorias WHERE id = ?', [id]);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };