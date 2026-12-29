<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\QuizController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{media}', [MediaController::class, 'show']);

/*
|--------------------------------------------------------------------------
| Protected Routes (Authenticated Users via JWT)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/users/{user}', [UserController::class, 'show']);
    Route::get('/users/{user}/collection', [UserController::class, 'collection']);
    Route::post('/users/{user}/collection/{media}', [UserController::class, 'addToCollection']);
    Route::delete('/users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);

    Route::get('/quiz/question', [QuizController::class, 'fetchQuestion']);
    Route::post('/quiz/questions/{question}/answer', [QuizController::class, 'submitAnswer']);
    Route::get('/quiz/score', [QuizController::class, 'score']);
});

/*
|--------------------------------------------------------------------------
| Creator Studio Routes (Authenticated + Creator Role)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:api', 'role:creator'])->group(function () {
    Route::apiResource('creator-studio/media', MediaController::class)->parameters(['media' => 'media']);

    Route::post('/media', [MediaController::class, 'store']);
    Route::match(['put', 'patch'], '/media/{media}', [MediaController::class, 'update']);
    Route::delete('/media/{media}', [MediaController::class, 'destroy']);
});
