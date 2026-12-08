const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { actualizarCampos } = require('./updateFields');

const RONDAS_BCRYPT = 10;
const COLUMNAS_ESCRIBIBLES = ['nombres', 'apellidos', 'email', 'password_hash', 'rol', 'activo'];

const CONSULTA_USUARIOS = 'SELECT id, nombres, apellidos, email, rol, activo, creado_en FROM usuarios';

function convertir(fila) {
  return { ...fila, activo: Boolean(fila.activo) };
}

// Filtros: rol y activo
async function listar(filtros) {
  const condiciones = [];
  const parametros = [];

  if (filtros.rol !== undefined) {
    condiciones.push('usuarios.rol = ?');
    parametros.push(filtros.rol);
  }
  if (filtros.activo !== undefined) {
    condiciones.push('usuarios.activo = ?');
    parametros.push(filtros.activo);
  }

  const donde = condiciones.length > 0 ? ' WHERE ' + condiciones.join(' AND ') : '';
  const [filas] = await pool.query(CONSULTA_USUARIOS + donde + ' ORDER BY usuarios.id', parametros);
  return filas.map(convertir);
}

async function buscarPorId(id) {
  const [filas] = await pool.query(CONSULTA_USUARIOS + ' WHERE usuarios.id = ?', [id]);
  return filas[0] ? convertir(filas[0]) : null;
}

// Solo para el login: es la unica consulta que trae el hash
async function buscarParaLogin(email) {
  const [filas] = await pool.query(
    'SELECT id, nombres, apellidos, email, password_hash, rol, activo FROM usuarios WHERE email = ?',
    [email]
  );
  return filas[0] || null;
}

// Si no llega rol o activo, se usan los valores por defecto
async function crear(datos) {
  const hash = await bcrypt.hash(datos.password, RONDAS_BCRYPT);
  const [resultado] = await pool.query(
    'INSERT INTO usuarios (nombres, apellidos, email, password_hash, rol, activo) VALUES (?, ?, ?, ?, ?, ?)',
    [datos.nombres, datos.apellidos, datos.email, hash, datos.rol ?? 'cliente', datos.activo ?? true]
  );
  return resultado.insertId;
}

// PUT y PATCH: si viene una contrasena nueva, se guarda su hash
async function actualizar(id, datos) {
  const cambios = { ...datos };
  if (cambios.password !== undefined) {
    cambios.password_hash = await bcrypt.hash(cambios.password, RONDAS_BCRYPT);
    delete cambios.password;
  }
  await actualizarCampos(pool, 'usuarios', COLUMNAS_ESCRIBIBLES, id, cambios);
}

async function eliminar(id) {
  await pool.query('DELETE FROM usuarios WHERE id = ?', [id]);
}

module.exports = { listar, buscarPorId, buscarParaLogin, crear, actualizar, eliminar };