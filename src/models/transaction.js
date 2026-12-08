const pool = require('../config/db');

async function ejecutarEnTransaccion(trabajo) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const resultado = await trabajo(conexion);
    await conexion.commit();
    return resultado;
  } catch (error) {
    try {
      await conexion.rollback();
    } catch (errorRollback) {
      console.error('No se pudo hacer rollback:', errorRollback.message);
    }
    throw error;
  } finally {
    conexion.release();
  }
}

module.exports = { ejecutarEnTransaccion };