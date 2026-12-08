const openapi = require('./openapi');

const PAGINA = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>WolfSports API - Documentacion</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({
      url: '/api/docs/openapi.json',
      dom_id: '#swagger-ui',
      persistAuthorization: true
    });
  </script>
</body>
</html>`;

function paginaDocs(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(PAGINA),
  });
  res.end(PAGINA);
}

function especificacionOpenApi(req, res) {
  const cuerpo = JSON.stringify(openapi);
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(cuerpo),
  });
  res.end(cuerpo);
}

module.exports = { paginaDocs, especificacionOpenApi };