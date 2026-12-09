const pool = require('../config/db');
const { actualizarCampos } = require('./updateFields');

const COLUMNAS_ESCRIBIBLES = ['sku', 'nombre', 'descripcion', 'talla', 'precio', 'stock', 'categoria_id', 'imagen'];

const CONSULTA_PRODUCTOS = `
  SELECT productos.id, productos.sku, productos.nombre, productos.descripcion,
         productos.talla, productos.precio, productos.stock, productos.imagen,
         productos.categoria_id, categorias.nombre AS categoria
  FROM productos
  INNER JOIN categorias ON categorias.id = productos.categoria_id
`;

// Filtros: categoria, talla, disponibles y buscar (todos opcionales)
async function listar(filtros) {
  const condiciones = [];
  const parametros = [];

  if (filtros.categoria !== undefined) {
    condiciones.push('productos.categoria_id = ?');
    parametros.push(filtros.categoria);
  }
  if (filtros.talla !== undefined) {
    condiciones.push('productos.talla = ?');
    parametros.push(filtros.talla);
  }
  if (filtros.disponibles === true) {
    condiciones.push('productos.stock > 0');
  }
  if (filtros.buscar) {
    condiciones.push('(productos.nombre LIKE ? OR productos.sku LIKE ?)');
    parametros.push('%' + filtros.buscar + '%', '%' + filtros.buscar + '%');
  }

  const donde = condiciones.length > 0 ? ' WHERE ' + condiciones.join(' AND ') : '';
  const [filas] = await pool.query(CONSULTA_PRODUCTOS + donde + ' ORDER BY productos.id', parametros);
  return filas;
}

async function buscarPorId(id) {
  const [filas] = await pool.query(CONSULTA_PRODUCTOS + ' WHERE productos.id = ?', [id]);
  return filas[0] || null;
}

async function crear(datos) {
  const [resultado] = await pool.query(
    `INSERT INTO productos (sku, nombre, descripcion, talla, precio, stock, categoria_id, imagen)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [datos.sku, datos.nombre, datos.descripcion, datos.talla, datos.precio, datos.stock, datos.categoria_id, datos.imagen]
  );
  return resultado.insertId;
}

async function actualizar(id, datos) {
  await actualizarCampos(pool, 'productos', COLUMNAS_ESCRIBIBLES, id, datos);
}

async function eliminar(id) {
  await pool.query('DELETE FROM productos WHERE id = ?', [id]);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };