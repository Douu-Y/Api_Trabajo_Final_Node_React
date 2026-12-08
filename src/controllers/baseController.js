const { leerCuerpo } = require('../utils/body');
const { enviarJson, enviarSinContenido } = require('../utils/responses');
const { validarCampos, leerId } = require('../utils/validations');
const { ErrorHttp } = require('../utils/error');

// etiqueta: texto para el mensaje 404 (ej: "La categoria")
// leerFiltros(consulta): opcional, arma los filtros del listado
// validarReferencias(datos): opcional, comprueba llaves foraneas con SELECT
function crearControlador({ etiqueta, modelo, reglas, leerFiltros, validarReferencias }) {
  async function buscarOFallar(id) {
    const registro = await modelo.buscarPorId(id);
    if (registro === null) {
      throw new ErrorHttp(404, etiqueta + ' con id ' + id + ' no existe');
    }
    return registro;
  }

  async function listar(req, res, parametros, consulta) {
    const filtros = leerFiltros ? leerFiltros(consulta) : {};
    enviarJson(res, 200, await modelo.listar(filtros));
  }

  async function obtener(req, res, parametros) {
    const id = leerId(parametros[0]);
    enviarJson(res, 200, await buscarOFallar(id));
  }

  async function crear(req, res) {
    const cuerpo = await leerCuerpo(req);
    const datos = validarCampos(cuerpo, reglas, 'POST');
    if (validarReferencias) {
      await validarReferencias(datos);
    }
    const id = await modelo.crear(datos);
    enviarJson(res, 201, await modelo.buscarPorId(id));
  }

  // PUT y PATCH comparten el flujo; cambia el modo de validacion
  async function modificar(req, res, parametros, modo) {
    const id = leerId(parametros[0]);
    await buscarOFallar(id);
    const cuerpo = await leerCuerpo(req);
    const datos = validarCampos(cuerpo, reglas, modo);
    if (validarReferencias) {
      await validarReferencias(datos);
    }
    await modelo.actualizar(id, datos);
    enviarJson(res, 200, await modelo.buscarPorId(id));
  }

  async function reemplazar(req, res, parametros) {
    await modificar(req, res, parametros, 'PUT');
  }

  async function actualizar(req, res, parametros) {
    await modificar(req, res, parametros, 'PATCH');
  }

  async function eliminar(req, res, parametros) {
    const id = leerId(parametros[0]);
    await buscarOFallar(id);
    await modelo.eliminar(id);
    enviarSinContenido(res);
  }

  return { listar, obtener, crear, reemplazar, actualizar, eliminar };
}

module.exports = { crearControlador };