async function actualizarCampos(ejecutor, tabla, columnasPermitidas, id, datos) {
  const columnas = Object.keys(datos).filter((columna) => columnasPermitidas.includes(columna));
  if (columnas.length === 0) {
    return;
  }

  const asignaciones = columnas.map((columna) => columna + ' = ?').join(', ');
  const valores = columnas.map((columna) => datos[columna]);

  await ejecutor.query('UPDATE ' + tabla + ' SET ' + asignaciones + ' WHERE id = ?', [...valores, id]);
}

module.exports = { actualizarCampos };