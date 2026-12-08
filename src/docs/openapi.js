const ref = (nombre) => ({ $ref: '#/components/schemas/' + nombre });
const contenidoJson = (esquema) => ({ 'application/json': { schema: esquema } });
const cuerpoJson = (esquema) => ({ required: true, content: contenidoJson(esquema) });
const seguridad = [{ bearerAuth: [] }];
const parametroId = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } };
const filtro = (nombre, tipo, descripcion) => ({
  name: nombre,
  in: 'query',
  required: false,
  description: descripcion,
  schema: { type: tipo },
});

// ---------- Respuestas de error reutilizables ----------
const DESCRIPCIONES_ERROR = {
  400: 'Datos invalidos',
  401: 'Falta el token o no es valido',
  403: 'No tienes permiso',
  404: 'No existe',
  409: 'Conflicto: valor duplicado o registro relacionado',
};
const respuestas = {};
for (const [codigo, descripcion] of Object.entries(DESCRIPCIONES_ERROR)) {
  respuestas['E' + codigo] = { description: descripcion, content: contenidoJson(ref('Error')) };
}
const errores = (...codigos) => Object.fromEntries(codigos.map((c) => [c, { $ref: '#/components/responses/E' + c }]));

// ---------- Esquemas ----------
const esquemas = {
  Error: { type: 'object', properties: { error: { type: 'string', example: 'El campo nombre es obligatorio' } } },

  Categoria: {
    type: 'object',
    properties: { id: { type: 'integer' }, nombre: { type: 'string' }, descripcion: { type: 'string', nullable: true } },
  },
  CategoriaEntrada: {
    type: 'object',
    required: ['nombre'],
    properties: {
      nombre: { type: 'string', maxLength: 60, example: 'Leggins' },
      descripcion: { type: 'string', maxLength: 255, nullable: true, example: 'Leggins deportivos de compresion' },
    },
  },

  Producto: {
    type: 'object',
    properties: {
      id: { type: 'integer' },
      sku: { type: 'string' },
      nombre: { type: 'string' },
      descripcion: { type: 'string', nullable: true },
      talla: { type: 'string' },
      precio: { type: 'integer', description: 'Pesos COP' },
      stock: { type: 'integer' },
      categoria_id: { type: 'integer' },
      categoria: { type: 'string' },
    },
  },
  ProductoEntrada: {
    type: 'object',
    required: ['sku', 'nombre', 'talla', 'precio', 'stock', 'categoria_id'],
    properties: {
      sku: { type: 'string', example: 'LEG-001' },
      nombre: { type: 'string', example: 'Leggins Wolf Fit' },
      descripcion: { type: 'string', nullable: true },
      talla: { type: 'string', enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'UNICA'], example: 'M' },
      precio: { type: 'integer', minimum: 0, example: 79900 },
      stock: { type: 'integer', minimum: 0, example: 20 },
      categoria_id: { type: 'integer', minimum: 1, example: 1 },
    },
  },

  Maquina: {
    type: 'object',
    properties: {
      id: { type: 'integer' },
      codigo: { type: 'string' },
      nombre: { type: 'string' },
      tipo: { type: 'string' },
      marca: { type: 'string' },
      modelo: { type: 'string', nullable: true },
      estado: { type: 'string' },
      fecha_adquisicion: { type: 'string', format: 'date', nullable: true },
      ubicacion: { type: 'string', nullable: true },
    },
  },
  MaquinaEntrada: {
    type: 'object',
    required: ['codigo', 'nombre', 'tipo', 'marca'],
    properties: {
      codigo: { type: 'string', example: 'MAQ-010' },
      nombre: { type: 'string', example: 'Cortadora de tela' },
      tipo: { type: 'string', example: 'Cortadora' },
      marca: { type: 'string', example: 'Eastman' },
      modelo: { type: 'string', nullable: true },
      estado: { type: 'string', enum: ['operativa', 'mantenimiento', 'fuera_servicio'], example: 'operativa' },
      fecha_adquisicion: { type: 'string', format: 'date', nullable: true, example: '2025-05-10' },
      ubicacion: { type: 'string', nullable: true, example: 'Planta 1' },
    },
  },

  Usuario: {
    type: 'object',
    properties: {
      id: { type: 'integer' },
      nombres: { type: 'string' },
      apellidos: { type: 'string' },
      email: { type: 'string' },
      rol: { type: 'string', enum: ['admin', 'cliente'] },
      activo: { type: 'boolean' },
      creado_en: { type: 'string' },
    },
  },
  UsuarioEntrada: {
    type: 'object',
    required: ['nombres', 'apellidos', 'email', 'password'],
    properties: {
      nombres: { type: 'string', example: 'Laura' },
      apellidos: { type: 'string', example: 'Gomez' },
      email: { type: 'string', example: 'laura@wolfsports.com' },
      password: { type: 'string', minLength: 8, maxLength: 72, example: 'Clave12345' },
      rol: { type: 'string', enum: ['admin', 'cliente'] },
      activo: { type: 'boolean' },
    },
  },

  RegistroEntrada: {
    type: 'object',
    required: ['nombres', 'apellidos', 'email', 'password'],
    properties: {
      nombres: { type: 'string', example: 'Yohan' },
      apellidos: { type: 'string', example: 'Perez' },
      email: { type: 'string', example: 'yohan@wolfsports.com' },
      password: { type: 'string', minLength: 8, maxLength: 72, example: 'Clave12345' },
    },
  },
  LoginEntrada: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', example: 'yohan@wolfsports.com' },
      password: { type: 'string', example: 'Clave12345' },
    },
  },
  LoginRespuesta: {
    type: 'object',
    properties: {
      token: { type: 'string' },
      tipo: { type: 'string', example: 'Bearer' },
      expira_en: { type: 'string', example: '2h' },
      usuario: ref('Usuario'),
    },
  },
};

// Variante PATCH de cada entrada: ningun campo es obligatorio
for (const nombre of ['CategoriaEntrada', 'ProductoEntrada', 'MaquinaEntrada', 'UsuarioEntrada']) {
  esquemas[nombre + 'Patch'] = { ...esquemas[nombre], required: undefined };
}

// ---------- Rutas ----------
const NOTAS = {
  publico: 'Acceso publico.',
  autenticado: 'Requiere token (cualquier rol).',
  admin: 'Requiere token de administrador.',
};
const ERRORES_ACCESO = { publico: [], autenticado: [401], admin: [401, 403] };

// lectura: 'publico' | 'autenticado' | 'admin' (crear, modificar y eliminar siempre es admin)
function agregarCrud(paths, { recurso, etiqueta, singular, entidad, lectura, filtros = [] }) {
  const base = '/api/' + recurso;
  const seguridadLectura = lectura === 'publico' ? {} : { security: seguridad };
  const erroresLectura = ERRORES_ACCESO[lectura];
  const notaEscritura = 'Requiere token de administrador.';

  paths[base] = {
    get: {
      tags: [etiqueta],
      summary: 'Listar ' + recurso,
      description: NOTAS[lectura],
      parameters: filtros,
      ...seguridadLectura,
      responses: {
        200: { description: 'Lista', content: contenidoJson({ type: 'array', items: ref(entidad) }) },
        ...errores(400, ...erroresLectura),
      },
    },
    post: {
      tags: [etiqueta],
      summary: 'Crear ' + singular,
      description: notaEscritura,
      security: seguridad,
      requestBody: cuerpoJson(ref(entidad + 'Entrada')),
      responses: { 201: { description: 'Creado', content: contenidoJson(ref(entidad)) }, ...errores(400, 401, 403, 409) },
    },
  };

  paths[base + '/{id}'] = {
    get: {
      tags: [etiqueta],
      summary: 'Obtener ' + singular + ' por id',
      description: NOTAS[lectura],
      parameters: [parametroId],
      ...seguridadLectura,
      responses: { 200: { description: 'Encontrado', content: contenidoJson(ref(entidad)) }, ...errores(...erroresLectura, 404) },
    },
    put: {
      tags: [etiqueta],
      summary: 'Reemplazar ' + singular,
      description: notaEscritura + ' PUT exige todos los campos; los opcionales que no se envian quedan en null.',
      parameters: [parametroId],
      security: seguridad,
      requestBody: cuerpoJson(ref(entidad + 'Entrada')),
      responses: { 200: { description: 'Actualizado', content: contenidoJson(ref(entidad)) }, ...errores(400, 401, 403, 404, 409) },
    },
    patch: {
      tags: [etiqueta],
      summary: 'Actualizar parcialmente ' + singular,
      description: notaEscritura + ' Envia solo los campos que cambian.',
      parameters: [parametroId],
      security: seguridad,
      requestBody: cuerpoJson(ref(entidad + 'EntradaPatch')),
      responses: { 200: { description: 'Actualizado', content: contenidoJson(ref(entidad)) }, ...errores(400, 401, 403, 404, 409) },
    },
    delete: {
      tags: [etiqueta],
      summary: 'Eliminar ' + singular,
      description: notaEscritura,
      parameters: [parametroId],
      security: seguridad,
      responses: { 204: { description: 'Eliminado, sin contenido' }, ...errores(401, 403, 404, 409) },
    },
  };
}

const paths = {};

paths['/api/auth/registro'] = {
  post: {
    tags: ['Auth'],
    summary: 'Registrar un usuario (rol cliente)',
    description: 'Acceso publico. El rol siempre es "cliente".',
    requestBody: cuerpoJson(ref('RegistroEntrada')),
    responses: { 201: { description: 'Usuario creado', content: contenidoJson(ref('Usuario')) }, ...errores(400, 409) },
  },
};
paths['/api/auth/login'] = {
  post: {
    tags: ['Auth'],
    summary: 'Iniciar sesion y obtener el token JWT',
    description: 'Acceso publico. Copia el token y pegalo en el boton Authorize.',
    requestBody: cuerpoJson(ref('LoginEntrada')),
    responses: { 200: { description: 'Sesion iniciada', content: contenidoJson(ref('LoginRespuesta')) }, ...errores(400, 401, 403) },
  },
};
paths['/api/auth/perfil'] = {
  get: {
    tags: ['Auth'],
    summary: 'Ver el perfil del usuario del token',
    security: seguridad,
    responses: { 200: { description: 'Perfil', content: contenidoJson(ref('Usuario')) }, ...errores(401) },
  },
};

agregarCrud(paths, { recurso: 'categorias', etiqueta: 'Categorias', singular: 'categoria', entidad: 'Categoria', lectura: 'publico' });
agregarCrud(paths, {
  recurso: 'productos',
  etiqueta: 'Productos (ropa deportiva)',
  singular: 'producto',
  entidad: 'Producto',
  lectura: 'publico',
  filtros: [
    filtro('categoria', 'integer', 'Id de la categoria'),
    filtro('talla', 'string', 'XS, S, M, L, XL, XXL o UNICA'),
    filtro('disponibles', 'boolean', 'true: solo con stock'),
    filtro('buscar', 'string', 'Texto en nombre o sku'),
  ],
});
agregarCrud(paths, {
  recurso: 'maquinas',
  etiqueta: 'Maquinas (maquinaria textil)',
  singular: 'maquina',
  entidad: 'Maquina',
  lectura: 'autenticado',
  filtros: [
    filtro('estado', 'string', 'operativa, mantenimiento o fuera_servicio'),
    filtro('tipo', 'string', 'Tipo exacto, por ejemplo Bordadora'),
    filtro('buscar', 'string', 'Texto en nombre, codigo o marca'),
  ],
});
agregarCrud(paths, {
  recurso: 'usuarios',
  etiqueta: 'Usuarios',
  singular: 'usuario',
  entidad: 'Usuario',
  lectura: 'admin',
  filtros: [filtro('rol', 'string', 'admin o cliente'), filtro('activo', 'boolean', 'true o false')],
});

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'API REST WolfSports',
    version: '1.0.0',
    description:
      'Catalogo de ropa deportiva, maquinaria textil y usuarios. ' +
      'Para probar las rutas protegidas: haz login, copia el token y pegalo en Authorize.',
  },
  tags: [{ name: 'Auth' }, { name: 'Categorias' }, { name: 'Productos (ropa deportiva)' }, { name: 'Maquinas (maquinaria textil)' }, { name: 'Usuarios' }],
  paths,
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: esquemas,
    responses: respuestas,
  },
};