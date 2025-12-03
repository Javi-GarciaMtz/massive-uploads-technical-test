DROP PROCEDURE IF EXISTS sp_list_personas;

CREATE PROCEDURE sp_list_personas(
    IN p_offset INT,
    IN p_limit INT
)
BEGIN
    SELECT COUNT(*) AS total FROM persona;

    SELECT
        p.id,
        p.nombre,
        p.paterno,
        p.materno
    FROM persona p
    ORDER BY p.id
    LIMIT p_offset, p_limit;
END;
