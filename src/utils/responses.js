function enviarJson(res, estado, datos) {
  const cuerpo = JSON.stringify(datos);
  res.writeHead(estado, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(cuerpo),
  });
  res.end(cuerpo);
}

function enviarError(res, estado, mensaje) {
  enviarJson(res, estado, { error: mensaje });
}

// DELETE exitoso: 204 sin cuerpo
function enviarSinContenido(res) {
  res.writeHead(204);
  res.end();
}

module.exports = { enviarJson, enviarError, enviarSinContenido };