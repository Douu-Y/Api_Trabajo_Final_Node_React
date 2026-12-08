const { ErrorHttp } = require('./error');

const MAXIMO_INT = 2147483647;

// Un id que no es numerico no puede existir: 404
function leerId(texto) {
  if (!/^\d+$/.test(texto) || Number(texto) > MAXIMO_INT) {
    throw new ErrorHttp(404, 'El id no existe');
  }
  return Number(texto);
}

// Filtros de la URL: devuelven undefined si no vienen
function leerFiltroEntero(consulta, nombre) {
  const valor = consulta.get(nombre);
  if (valor === null) {
    return undefined;
  }
  if (!/^\d+$/.test(valor)) {
    throw new ErrorHttp(400, 'El filtro ' + nombre + ' debe ser un numero entero');
  }
  return Number(valor);
}

function leerFiltroBooleano(consulta, nombre) {
  const valor = consulta.get(nombre);
  if (valor === null) {
    return undefined;
  }
  if (valor !== 'true' && valor !== 'false') {
    throw new ErrorHttp(400, 'El filtro ' + nombre + ' debe ser true o false');
  }
  return valor === 'true';
}

function esFechaValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    return false;
  }
  const fecha = new Date(texto + 'T00:00:00Z');
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === texto;
}

function esObligatorio(regla, modo) {
  if (modo === 'PUT' && regla.obligatorioPut !== undefined) {
    return regla.obligatorioPut;
  }
  return regla.obligatorio === true;
}

function validarValor(campo, valor, regla) {
  if (valor === null) {
    if (regla.permiteNull) {
      return null;
    }
    throw new ErrorHttp(400, 'El campo ' + campo + ' no puede ser null');
  }

  if (regla.tipo === 'texto') {
    if (typeof valor !== 'string') {
      throw new ErrorHttp(400, 'El campo ' + campo + ' debe ser texto');
    }
    const texto = valor.trim();
    if (texto === '') {
      if (regla.permiteNull) {
        return null;
      }
      throw new ErrorHttp(400, 'El campo ' + campo + ' no puede estar vacio');
    }
    if (regla.max !== undefined && texto.length > regla.max) {
      throw new ErrorHttp(400, 'El campo ' + campo + ' supera ' + regla.max + ' caracteres');
    }
    if (regla.patron && !regla.patron.test(texto)) {
      throw new ErrorHttp(400, 'El campo ' + campo + ' tiene un formato invalido');
    }
    if (regla.valoresPermitidos && !regla.valoresPermitidos.includes(texto)) {
      throw new ErrorHttp(400, 'El campo ' + campo + ' solo acepta: ' + regla.valoresPermitidos.join(', '));
    }
    return texto;
  }

  if (regla.tipo === 'entero') {
    if (typeof valor !== 'number' || !Number.isInteger(valor)) {
      throw new ErrorHttp(400, 'El campo ' + campo + ' debe ser un numero entero');
    }
    const minimo = regla.minimo !== undefined ? regla.minimo : 0;
    const maximo = regla.maximo !== undefined ? regla.maximo : MAXIMO_INT;
    if (valor < minimo || valor > maximo) {
      throw new ErrorHttp(400, 'El campo ' + campo + ' debe estar entre ' + minimo + ' y ' + maximo);
    }
    return valor;
  }

  if (regla.tipo === 'booleano') {
    if (typeof valor !== 'boolean') {
      throw new ErrorHttp(400, 'El campo ' + campo + ' debe ser true o false');
    }
    return valor;
  }

  if (regla.tipo === 'fecha') {
    if (typeof valor !== 'string' || !esFechaValida(valor)) {
      throw new ErrorHttp(400, 'El campo ' + campo + ' debe ser una fecha valida AAAA-MM-DD');
    }
    return valor;
  }

  throw new Error('Tipo de regla desconocido: ' + regla.tipo);
}

// modo: 'POST', 'PUT' o 'PATCH'
// POST y PUT: todos los obligatorios deben venir; los opcionales que no
//             vienen quedan en null (o en su valor por defecto en POST).
// PATCH:      solo se devuelven los campos enviados; un cuerpo vacio es 400.
function validarCampos(cuerpo, reglas, modo) {
  const camposPermitidos = Object.keys(reglas);

  for (const campo of Object.keys(cuerpo)) {
    if (!camposPermitidos.includes(campo)) {
      throw new ErrorHttp(400, 'Campo no permitido: ' + campo);
    }
  }

  const datos = {};
  for (const campo of camposPermitidos) {
    const regla = reglas[campo];
    const enviado = Object.prototype.hasOwnProperty.call(cuerpo, campo);

    if (!enviado) {
      if (modo === 'PATCH') {
        continue;
      }
      if (esObligatorio(regla, modo)) {
        throw new ErrorHttp(400, 'El campo ' + campo + ' es obligatorio');
      }
      datos[campo] = modo === 'POST' && regla.porDefecto !== undefined ? regla.porDefecto : null;
      continue;
    }

    datos[campo] = validarValor(campo, cuerpo[campo], regla);
  }

  if (modo === 'PATCH' && Object.keys(datos).length === 0) {
    throw new ErrorHttp(400, 'El cuerpo no puede estar vacio');
  }

  return datos;
}

module.exports = { leerId, leerFiltroEntero, leerFiltroBooleano, validarCampos };