DROP TABLE IF EXISTS tmp_poblacion;

CREATE TABLE IF NOT EXISTS tmp_poblacion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    paterno VARCHAR(100),
    materno VARCHAR(100),
    telefono VARCHAR(20),
    calle VARCHAR(150),
    numero_exterior VARCHAR(20),
    numero_interior VARCHAR(20),
    colonia VARCHAR(150),
    cp VARCHAR(10),
    procesado TINYINT(1) DEFAULT 0
);

DROP TABLE IF EXISTS persona;

CREATE TABLE IF NOT EXISTS persona (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    paterno VARCHAR(100),
    materno VARCHAR(100),
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

DROP TABLE IF EXISTS telefono;

CREATE TABLE IF NOT EXISTS telefono (
    id INT AUTO_INCREMENT PRIMARY KEY,
    persona_id INT NOT NULL,
    telefono VARCHAR(20),
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_telefono_persona FOREIGN KEY (persona_id) REFERENCES persona(id)
);

DROP TABLE IF EXISTS direccion;

CREATE TABLE IF NOT EXISTS direccion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    persona_id INT NOT NULL,
    calle VARCHAR(150),
    numero_exterior VARCHAR(20),
    numero_interior VARCHAR(20),
    colonia VARCHAR(150),
    cp VARCHAR(10),
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_direccion_persona FOREIGN KEY (persona_id) REFERENCES persona(id)
);
