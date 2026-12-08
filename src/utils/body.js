const { ErrorHttp } = require('./error');

const LIMITE_BYTES = 1024 * 1024; // 1 MB

function leerCuerpo(req) {
  return new Promise((resolver, rechazar) => {
    const partes = [];
    let tamano = 0;
    let rechazado = false;

    req.on('data', (parte) => {
      tamano += parte.length;
      if (tamano > LIMITE_BYTES) {
        if (!rechazado) {
          rechazado = true;
          rechazar(new ErrorHttp(400, 'El cuerpo de la peticion es demasiado grande'));
        }
        return;
      }
      partes.push(parte);
    });

    req.on('end', () => {
      if (rechazado) {
        return;
      }
      const texto = Buffer.concat(partes).toString('utf8');
      if (texto.trim() === '') {
        resolver({});
        return;
      }
      try {
        const cuerpo = JSON.parse(texto);
        if (cuerpo === null || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
          rechazar(new ErrorHttp(400, 'El cuerpo debe ser un objeto JSON'));
          return;
        }
        resolver(cuerpo);
      } catch (error) {
        rechazar(new ErrorHttp(400, 'El cuerpo no es un JSON valido'));
      }
    });

    req.on('error', (error) => rechazar(error));
  });
}

module.exports = { leerCuerpo };