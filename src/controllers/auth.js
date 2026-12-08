const bcrypt = require('bcryptjs');
const modelo = require('../models/users');
const { leerCuerpo } = require('../utils/body');
const { enviarJson } = require('../utils/responses');
const { validarCampos } = require('../utils/validations');
const { ErrorHttp } = require('../utils/error');
const { firmarToken } = require('../utils/autenticacion');

// El registro publico NO acepta rol: siempre nace como "cliente"
const reglasRegistro = {
  nombres: { tipo: 'texto', obligatorio: true, max: 80 },
  apellidos: { tipo: 'texto', obligatorio: true, max: 80 },
  email: { tipo: 'texto', obligatorio: true, max: 120, patron: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { tipo: 'texto', obligatorio: true, max: 72, patron: /^.{8,72}$/ },
};

const reglasLogin = {
  email: { tipo: 'texto', obligatorio: true, max: 120 },
  password: { tipo: 'texto', obligatorio: true, max: 72 },
};

// POST /api/auth/registro
async function registro(req, res) {
  const cuerpo = await leerCuerpo(req);
  const datos = validarCampos(cuerpo, reglasRegistro, 'POST');
  const id = await modelo.crear(datos);
  enviarJson(res, 201, await modelo.buscarPorId(id));
}

// POST /api/auth/login
async function login(req, res) {
  const cuerpo = await leerCuerpo(req);
  const datos = validarCampos(cuerpo, reglasLogin, 'POST');

  const usuario = await modelo.buscarParaLogin(datos.email);
  const coincide = usuario !== null && (await bcrypt.compare(datos.password, usuario.password_hash));

  // Mismo mensaje si el correo no existe o la clave falla: no se revela cual fue
  if (!coincide) {
    throw new ErrorHttp(401, 'Correo o contrasena incorrectos');
  }
  if (!usuario.activo) {
    throw new ErrorHttp(403, 'El usuario esta inactivo');
  }

  enviarJson(res, 200, {
    token: firmarToken(usuario),
    tipo: 'Bearer',
    expira_en: process.env.JWT_EXPIRES || '2h',
    usuario: {
      id: usuario.id,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      email: usuario.email,
      rol: usuario.rol,
    },
  });
}

// GET /api/auth/perfil (req.usuario lo deja exigirAcceso)
async function perfil(req, res) {
  const usuario = await modelo.buscarPorId(req.usuario.id);
  if (usuario === null) {
    throw new ErrorHttp(401, 'El usuario del token ya no existe');
  }
  enviarJson(res, 200, usuario);
}

module.exports = { registro, login, perfil };