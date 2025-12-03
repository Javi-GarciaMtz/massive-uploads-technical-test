<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Validator;
use Illuminate\Http\Request;

use App\Services\PopulationUploadService;
use App\Services\PopulationQueryService;


class PopulationController extends Controller
{

    public function __construct(
        private PopulationUploadService $populationUploadService,
        private PopulationQueryService $populationQueryService
    ) {}

    public function upload(Request $request) {

        // * Validacion manual para API (NO redirige)
        $validator = Validator::make($request->all(), [
            'file' => ['required', 'file', 'mimes:csv,txt']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validacion',
                'errors'  => $validator->errors()
            ], 422);
        }

        // * Ya seguro, si existe
        $path = $request->file('file')->store('uploads/population');
        $fullPath = storage_path('app/' . $path);

        $result = $this->populationUploadService->uploadFileInTemp($fullPath);

        if(!$result["success"]) {
            return response()->json([
                'success' => false,
                'message' => $result["message"],
                'path' => $path
            ], 500);
        }

        $this->populationUploadService->temporaryMigrationOfPeople();

        return response()->json([
            'success' => true,
            'message' => 'Archivo recibido y cargado en tabla temporal',
            'path' => $path
        ], 200);

    }

    public function index(Request $request) {

        // * Validacion manual para API (NO redirige)
        $validator = Validator::make($request->all(), [
            'page' => 'required|numeric',
            'per_page' => 'required|numeric'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors'  => $validator->errors()
            ], 422);
        }

        // * Page empieza en 1
        $page = (int) $request->input('page');
        $perPage = (int) $request->input('per_page');

        $result = $this->populationQueryService->listPeople($page, $perPage);

        return response()->json($result);
    }

    public function show(int $id) {
        $detalle = $this->populationQueryService->detailPerson($id);

        if (!$detalle) {
            return response()->json(['message' => 'No encontrado'], 404);
        }

        return response()->json($detalle);
    }

}
