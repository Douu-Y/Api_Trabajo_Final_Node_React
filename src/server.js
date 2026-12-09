const http = require('http');

// El .env se carga ANTES de importar el pool (db.js lee process.env)
try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== 'ENOENT') {
    throw error;
  }
}

// Sin secreto no se pueden firmar ni verificar tokens JWT
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('Falta JWT_SECRET en el .env (minimo 16 caracteres).');
  process.exit(1);
}

const pool = require('./config/db');
const { despachar } = require('./router');
const { ErrorHttp, traducirErrorMysql } = require('./utils/error');
const { enviarError } = require('./utils/responses');

const PUERTO = Number(process.env.PORT) || 3000;

// Convierte cualquier error en una respuesta JSON
function manejarError(res, error) {
  let estado = 500;
  let mensaje = 'Error interno del servidor';

  if (error instanceof ErrorHttp) {
    estado = error.estado;
    mensaje = error.message;
  } else {
    const traducido = traducirErrorMysql(error);
    if (traducido) {
      estado = traducido.estado;
      mensaje = traducido.message;
    }
  }

  // El detalle solo se muestra en la consola, nunca al cliente
  if (estado >= 500) {
    console.error('Error:', error);
  }

  if (res.headersSent) {
    res.end();
    return;
  }
  enviarError(res, estado, mensaje);
}

async function manejarPeticion(req, res) {
  const inicio = Date.now();
  const rutaRegistro = req.url.split('?')[0];

  // Registro de cada peticion
  res.on('finish', () => {
    console.log(req.method + ' ' + rutaRegistro + ' -> ' + res.statusCode + ' (' + (Date.now() - inicio) + ' ms)');
  });

  // CORS: permite que la app web llame a la API
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    await despachar(req, res);
  } catch (error) {
    manejarError(res, error);
  }
}

const servidor = http.createServer(manejarPeticion);

// Apagado ordenado
let apagando = false;
function apagar(senal) {
  if (apagando) {
    return;
  }
  apagando = true;
  console.log(senal + ' recibido. Cerrando servidor...');

  servidor.close(async () => {
    try {
      await pool.end();
      console.log('Pool de conexiones cerrado.');
    } catch (error) {
      console.error('Error al cerrar el pool:', error.message);
    }
    process.exit(0);
  });
  servidor.closeIdleConnections();
}

process.on('SIGINT', () => apagar('SIGINT'));
process.on('SIGTERM', () => apagar('SIGTERM'));

// Ningun error suelto debe tumbar el servidor
process.on('unhandledRejection', (motivo) => console.error('Promesa rechazada sin manejar:', motivo));
process.on('uncaughtException', (error) => console.error('Excepcion sin capturar:', error));

// Probar la conexion antes de escuchar peticiones
async function iniciar() {
  try {
    await pool.query('SELECT 1');
    console.log('Conexion a MySQL establecida correctamente.');
  } catch (error) {
    console.error('No se pudo conectar a MySQL: ' + (error.code || '') + ' ' + error.message);
    console.error('Revisa que MySQL este encendido y que las credenciales del .env sean correctas.');
    process.exit(1);
  }

  servidor.listen(PUERTO, () => {
    console.log('API WolfSports escuchando en http://localhost:' + PUERTO);
    console.log('Documentacion Swagger en http://localhost:' + PUERTO + '/api/docs');
  });
}

iniciar();