DROP PROCEDURE IF EXISTS sp_persona_detalle;

CREATE PROCEDURE sp_persona_detalle(IN p_persona_id INT)
BEGIN
    -- datos de persona
    SELECT * FROM persona WHERE id = p_persona_id;

    -- teléfonos
    SELECT * FROM telefono WHERE persona_id = p_persona_id;

    -- direcciones
    SELECT * FROM direccion WHERE persona_id = p_persona_id;
END
