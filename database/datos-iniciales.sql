USE wolfsports;

INSERT INTO categorias (nombre, descripcion) VALUES
  ('Camisetas', 'Camisetas deportivas de secado rapido'),
  ('Pantalonetas', 'Pantalonetas y shorts para entrenar'),
  ('Sudaderas', 'Sudaderas y chaquetas deportivas');

INSERT INTO productos (sku, nombre, descripcion, talla, precio, stock, categoria_id) VALUES
  ('CAM-001', 'Camiseta Wolf Run', 'Tela dry-fit', 'M', 59900, 25, 1),
  ('CAM-002', 'Camiseta Wolf Run', 'Tela dry-fit', 'L', 59900, 18, 1),
  ('PAN-001', 'Pantaloneta Wolf Fit', NULL, 'M', 49900, 30, 2),
  ('SUD-001', 'Sudadera Wolf Pack', 'Algodon perchado', 'XL', 129900, 0, 3);

INSERT INTO maquinas (codigo, nombre, tipo, marca, modelo, estado, fecha_adquisicion, ubicacion) VALUES
  ('MAQ-001', 'Fileteadora industrial', 'Fileteadora', 'Juki', 'MO-6814S', 'operativa', '2024-03-15', 'Planta 1'),
  ('MAQ-002', 'Maquina plana', 'Plana', 'Brother', 'S-7220C', 'mantenimiento', '2023-08-02', 'Planta 1'),
  ('MAQ-003', 'Bordadora de 6 cabezas', 'Bordadora', 'Tajima', NULL, 'operativa', '2025-01-20', 'Planta 2');