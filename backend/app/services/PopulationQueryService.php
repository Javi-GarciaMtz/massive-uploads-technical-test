<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class PopulationQueryService
{

    public function listPeople(int $page, int $perPage = 100): array {
        $offset = ($page - 1) * $perPage;

        // * Obtener PDO desde la conexión de Laravel
        $pdo = DB::getPdo();

        // * Preparar llamada
        $stmt = $pdo->prepare("CALL sp_list_personas(?, ?)");

        // * Ejecutar SP con paraametros
        $stmt->execute([$offset, $perPage]);

        // * primer resultset: el COUNT(*)
        $totalResult = $stmt->fetch(\PDO::FETCH_OBJ);
        $total = $totalResult->total;

        // * Pasar al segundo resultset
        $stmt->nextRowset();

        // * Segundo resultset: las filas
        $rows = $stmt->fetchAll(\PDO::FETCH_OBJ);

        // * Calcular total de páginas
        $totalPages = (int) ceil($total / $perPage);

        return [
            'data' => $rows,
            'meta' => [
                'page'        => $page,
                'per_page'    => $perPage,
                'total'       => $total,
                'total_pages' => $totalPages
            ],
        ];
    }

    public function detailPerson(int $personId): ?array {
        // * sp_persona_detalle regresa 3 resultsets
        $pdo = DB::connection()->getPdo();

        $stmt = $pdo->prepare('CALL sp_persona_detalle(?)');
        $stmt->execute([$personId]);

        // * 1er resultset: persona
        $person = $stmt->fetchAll(\PDO::FETCH_ASSOC);

        if (empty($person)) {
            return null;
        }

        // * 2do resultset: teléfonos
        $stmt->nextRowset();
        $phones = $stmt->fetchAll(\PDO::FETCH_ASSOC);

        // * 3er resultset: direcciones
        $stmt->nextRowset();
        $addresses = $stmt->fetchAll(\PDO::FETCH_ASSOC);

        return [
            'person' => $person[0],
            'phones' => $phones,
            'addresses' => $addresses,
        ];
    }

}
