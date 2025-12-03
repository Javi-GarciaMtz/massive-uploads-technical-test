<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class PopulationUploadService
{
    public function uploadFileInTemp(string $fullPath): array
    {
        try {
            if (!file_exists($fullPath)) {
                return [
                    'success' => false,
                    'message' => "El archivo no existe: {$fullPath}"
                ];
            }

            // * Limpia la tabla temporal
            DB::statement('TRUNCATE TABLE tmp_poblacion');

            // * Obtenemos el PDO
            $pdo = DB::connection()->getPdo();
            $pdo->setAttribute(\PDO::MYSQL_ATTR_LOCAL_INFILE, true);

            // * Prepara ruta
            $filePath = addslashes($fullPath);

            // * se ajusta LINES TERMINATED BY segun tu CSV
            $sql = "
                LOAD DATA LOCAL INFILE '{$filePath}'
                INTO TABLE tmp_poblacion
                FIELDS TERMINATED BY ','
                ENCLOSED BY '\"'
                LINES TERMINATED BY '\n'
                IGNORE 1 LINES
                (nombre,paterno,materno,telefono,calle,numero_exterior,
                numero_interior,colonia,cp)
            ";

            // * Ejecutar
            $pdo->exec($sql);

            // * Obtener cuantos registros quedaron cargados
            $count = DB::table('tmp_poblacion')->count();

            return [
                'success' => true,
                'message' => "Archivo cargado correctamente",
                'count'   => $count,
                'path'    => $fullPath
            ];

        } catch (\Throwable $e) {

            return [
                'success' => false,
                'message' => "Error al cargar archivo: " . $e->getMessage(),
            ];
        }
    }

    public function temporaryMigrationOfPeople(): void
    {
        DB::beginTransaction();

        try {
            DB::statement('CALL sp_migrar_tmp_a_personas()');
            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            throw $e;
        }
    }
}
