SET NAMES utf8mb4;

DROP DATABASE IF EXISTS wolfsports;
CREATE DATABASE wolfsports CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wolfsports;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    email VARCHAR(120) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    rol ENUM('admin', 'cliente') NOT NULL DEFAULT 'cliente',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_usuarios_email UNIQUE (email)
);

CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    descripcion VARCHAR(255) NULL,
    CONSTRAINT uq_categorias_nombre UNIQUE (nombre)
);

-- Ropa deportiva (catalogo). El precio va en pesos enteros (COP)
CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(30) NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    descripcion VARCHAR(255) NULL,
    talla ENUM('XS', 'S', 'M', 'L', 'XL', 'XXL', 'UNICA') NOT NULL,
    precio INT NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    categoria_id INT NOT NULL,
    CONSTRAINT uq_productos_sku UNIQUE (sku),
    CONSTRAINT chk_productos_precio CHECK (precio >= 0),
    CONSTRAINT chk_productos_stock CHECK (stock >= 0),
    CONSTRAINT fk_productos_categorias FOREIGN KEY (categoria_id) REFERENCES categorias (id) ON DELETE RESTRICT
);

-- Maquinaria textil
CREATE TABLE maquinas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    tipo VARCHAR(60) NOT NULL,
    marca VARCHAR(60) NOT NULL,
    modelo VARCHAR(60) NULL,
    estado ENUM('operativa', 'mantenimiento', 'fuera_servicio') NOT NULL DEFAULT 'operativa',
    fecha_adquisicion DATE NULL,
    ubicacion VARCHAR(80) NULL,
    CONSTRAINT uq_maquinas_codigo UNIQUE (codigo)
);