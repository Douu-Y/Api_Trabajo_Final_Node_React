const jwt = require('jsonwebtoken');
const { ErrorHttp } = require('./error');

const ALGORITMO = 'HS256';

// El secreto vive en el .env, nunca en el codigo
function leerSecreto() {
  const secreto = process.env.JWT_SECRET;
  if (!secreto || secreto.length < 16) {
    throw new Error('JWT_SECRET no esta definido o es muy corto (minimo 16 caracteres)');
  }
  return secreto;
}

// El payload lleva solo el id (claim "sub") y el rol. Nada sensible.
function firmarToken(usuario) {
  return jwt.sign({ rol: usuario.rol }, leerSecreto(), {
    algorithm: ALGORITMO,
    subject: String(usuario.id),
    expiresIn: process.env.JWT_EXPIRES || '2h',
  });
}

function verificarToken(token) {
  const secreto = leerSecreto(); // fuera del try: un error de configuracion no es un 401
  try {
    // algorithms fija HS256: asi no se aceptan tokens firmados con otro algoritmo
    return jwt.verify(token, secreto, { algorithms: [ALGORITMO] });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ErrorHttp(401, 'El token expiro, inicia sesion de nuevo');
    }
    throw new ErrorHttp(401, 'Token invalido');
  }
}

// nivel: 'publico' | 'autenticado' | 'admin'
// Si pasa, deja el usuario del token en req.usuario
function exigirAcceso(req, nivel) {
  if (nivel === 'publico') {
    return;
  }

  const cabecera = req.headers.authorization || '';
  const [esquema, token] = cabecera.split(' ');
  if (!esquema || esquema.toLowerCase() !== 'bearer' || !token) {
    throw new ErrorHttp(401, 'Falta el token. Envia el encabezado Authorization: Bearer <token>');
  }

  const datos = verificarToken(token);
  req.usuario = { id: Number(datos.sub), rol: datos.rol };

  if (nivel === 'admin' && req.usuario.rol !== 'admin') {
    throw new ErrorHttp(403, 'No tienes permiso para realizar esta accion');
  }
}

module.exports = { firmarToken, verificarToken, exigirAcceso };