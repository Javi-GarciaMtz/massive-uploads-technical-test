DROP PROCEDURE IF EXISTS sp_migrar_tmp_a_personas;

CREATE PROCEDURE sp_migrar_tmp_a_personas()
BEGIN
    -- 1) Insertar PERSONAS nuevas (una sola por nombre+paterno+materno)
    INSERT INTO persona (nombre, paterno, materno, created_at, updated_at)
    SELECT DISTINCT
        t.nombre,
        t.paterno,
        t.materno,
        NOW(),
        NOW()
    FROM tmp_poblacion t
    LEFT JOIN persona p
        ON  p.nombre  = t.nombre
        AND p.paterno = t.paterno
        AND p.materno = t.materno
    WHERE t.procesado = 0
      AND p.id IS NULL;

    -- 2) Insertar TELÉFONOS (N por persona, evitando duplicados exactos)
    INSERT INTO telefono (persona_id, telefono, created_at, updated_at)
    SELECT DISTINCT
        p.id AS persona_id,
        t.telefono,
        NOW(),
        NOW()
    FROM tmp_poblacion t
    JOIN persona p
        ON  p.nombre  = t.nombre
        AND p.paterno = t.paterno
        AND p.materno = t.materno
    WHERE t.procesado = 0
      AND t.telefono IS NOT NULL
      AND t.telefono <> ''
      -- Evitar insertar el mismo teléfono dos veces para la misma persona
      AND NOT EXISTS (
          SELECT 1
          FROM telefono tel
          WHERE tel.persona_id = p.id
            AND tel.telefono   = t.telefono
      );

    -- 3) Insertar DIRECCIONES (N por persona, evitando duplicados exactos)
    INSERT INTO direccion (
        persona_id,
        calle,
        numero_exterior,
        numero_interior,
        colonia,
        cp,
        created_at,
        updated_at
    )
    SELECT DISTINCT
        p.id AS persona_id,
        t.calle,
        t.numero_exterior,
        t.numero_interior,
        t.colonia,
        t.cp,
        NOW(),
        NOW()
    FROM tmp_poblacion t
    JOIN persona p
        ON  p.nombre  = t.nombre
        AND p.paterno = t.paterno
        AND p.materno = t.materno
    WHERE t.procesado = 0
      AND t.calle IS NOT NULL
      AND t.calle <> ''
      -- Evitar insertar la misma dirección dos veces para la misma persona
      AND NOT EXISTS (
          SELECT 1
          FROM direccion d
          WHERE d.persona_id      = p.id
            AND d.calle           = t.calle
            AND d.numero_exterior = t.numero_exterior
            AND d.numero_interior = t.numero_interior
            AND d.colonia         = t.colonia
            AND d.cp              = t.cp
      );

    -- 4) Marcar como procesado
    UPDATE tmp_poblacion
    SET procesado = 1
    WHERE procesado = 0;
END
