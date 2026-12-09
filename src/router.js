const { enviarJson } = require('./utils/responses');
const { ErrorHttp } = require('./utils/error');
const { exigirAcceso } = require('./utils/autenticacion');
const categorias = require('./controllers/categories');
const productos = require('./controllers/products');
const maquinas = require('./controllers/machines');
const usuarios = require('./controllers/users');
const auth = require('./controllers/auth');
const { paginaDocs, especificacionOpenApi } = require('./docs/swagger');

// Quien puede leer (GET) y quien puede escribir (POST, PUT, PATCH)
// Eliminar (DELETE) es siempre solo para el admin, ver rutasCrud
const CATALOGO = { lectura: 'publico', escritura: 'admin' };
const INTERNO = { lectura: 'autenticado', escritura: 'admin' };
const SOLO_ADMIN = { lectura: 'admin', escritura: 'admin' };

// Las 6 rutas CRUD de un recurso
function rutasCrud(recurso, controlador, acceso) {
  return [
    { metodo: 'GET', ruta: '/api/' + recurso, manejador: controlador.listar, acceso: acceso.lectura },
    { metodo: 'GET', ruta: '/api/' + recurso + '/:id', manejador: controlador.obtener, acceso: acceso.lectura },
    { metodo: 'POST', ruta: '/api/' + recurso, manejador: controlador.crear, acceso: acceso.escritura },
    { metodo: 'PUT', ruta: '/api/' + recurso + '/:id', manejador: controlador.reemplazar, acceso: acceso.escritura },
    { metodo: 'PATCH', ruta: '/api/' + recurso + '/:id', manejador: controlador.actualizar, acceso: acceso.escritura },
    // Eliminar: solo el admin
    { metodo: 'DELETE', ruta: '/api/' + recurso + '/:id', manejador: controlador.eliminar, acceso: 'admin' },
  ];
}

function paginaInicio(req, res) {
  enviarJson(res, 200, {
    nombre: 'API REST WolfSports',
    documentacion: '/api/docs',
    recursos: ['/api/auth', '/api/categorias', '/api/productos', '/api/maquinas', '/api/usuarios'],
  });
}

const tablaRutas = [
  { metodo: 'GET', ruta: '/', manejador: paginaInicio, acceso: 'publico' },
  { metodo: 'GET', ruta: '/api/docs', manejador: paginaDocs, acceso: 'publico' },
  { metodo: 'GET', ruta: '/api/docs/openapi.json', manejador: especificacionOpenApi, acceso: 'publico' },
  { metodo: 'POST', ruta: '/api/auth/registro', manejador: auth.registro, acceso: 'publico' },
  { metodo: 'POST', ruta: '/api/auth/login', manejador: auth.login, acceso: 'publico' },
  { metodo: 'GET', ruta: '/api/auth/perfil', manejador: auth.perfil, acceso: 'autenticado' },
  ...rutasCrud('categorias', categorias, CATALOGO),
  ...rutasCrud('productos', productos, CATALOGO),
  ...rutasCrud('maquinas', maquinas, INTERNO),
  ...rutasCrud('usuarios', usuarios, SOLO_ADMIN),
].map((entrada) => ({
  ...entrada,
  // ":id" se convierte en un grupo que captura el valor de la URL
  expresion: new RegExp('^' + entrada.ruta.replace(':id', '([^/]+)') + '$'),
}));

async function despachar(req, res) {
  const url = new URL(req.url, 'http://localhost');
  let ruta = url.pathname;
  if (ruta.length > 1 && ruta.endsWith('/')) {
    ruta = ruta.slice(0, -1);
  }

  const coincidentes = tablaRutas.filter((entrada) => entrada.expresion.test(ruta));
  if (coincidentes.length === 0) {
    throw new ErrorHttp(404, 'La ruta no existe');
  }

  const entrada = coincidentes.find((candidata) => candidata.metodo === req.method);
  if (!entrada) {
    res.setHeader('Allow', coincidentes.map((candidata) => candidata.metodo).join(', '));
    throw new ErrorHttp(405, 'Metodo no permitido en esta ruta');
  }

  // JWT: antes de leer el cuerpo o tocar la base de datos
  exigirAcceso(req, entrada.acceso);

  const parametros = ruta.match(entrada.expresion).slice(1);
  await entrada.manejador(req, res, parametros, url.searchParams);
}

module.exports = { despachar };