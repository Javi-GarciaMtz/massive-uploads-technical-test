<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\PopulationController;
use App\Http\Controllers\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {

    // ? Solo ADMIN puede cargar y procesar
    Route::middleware('role:admin')->group(function () {
        Route::post('/population/upload', [PopulationController::class, 'upload']);
    });

    // ? Cualquier usuario autenticado puede consultar (admin + consulta)
    Route::post('/population', [PopulationController::class, 'index']);
    Route::get('/population/{id}', [PopulationController::class, 'show']);

});
