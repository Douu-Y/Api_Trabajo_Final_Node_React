class ErrorHttp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.name = 'ErrorHttp';
    this.estado = estado;
  }
}

const TRADUCCIONES_MYSQL = {
  ER_DUP_ENTRY: { estado: 409, mensaje: 'Ya existe un registro con ese valor, que debe ser unico' },
  ER_NO_REFERENCED_ROW_2: { estado: 400, mensaje: 'La referencia indicada no existe' },
  ER_ROW_IS_REFERENCED_2: { estado: 409, mensaje: 'El registro tiene registros relacionados y no se puede eliminar' },
  ER_CHECK_CONSTRAINT_VIOLATED: { estado: 400, mensaje: 'Un valor no cumple las restricciones de la base de datos' },
  ER_CONSTRAINT_FAILED: { estado: 400, mensaje: 'Un valor no cumple las restricciones de la base de datos' }, // MariaDB
  ER_DATA_TOO_LONG: { estado: 400, mensaje: 'Un texto supera el tamano permitido' },
  ER_WARN_DATA_OUT_OF_RANGE: { estado: 400, mensaje: 'Un numero esta fuera de rango' },
  ECONNREFUSED: { estado: 503, mensaje: 'La base de datos no esta disponible' },
  ER_ACCESS_DENIED_ERROR: { estado: 503, mensaje: 'La base de datos no esta disponible' },
  ER_BAD_DB_ERROR: { estado: 503, mensaje: 'La base de datos no esta disponible' },
  PROTOCOL_CONNECTION_LOST: { estado: 503, mensaje: 'La base de datos no esta disponible' },
};

// Devuelve un ErrorHttp si el error.code de mysql2 es conocido, o null si no
function traducirErrorMysql(error) {
  const traduccion = TRADUCCIONES_MYSQL[error.code];
  if (!traduccion) {
    return null;
  }
  return new ErrorHttp(traduccion.estado, traduccion.mensaje);
}

module.exports = { ErrorHttp, traducirErrorMysql };