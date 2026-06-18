<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Throwable;

class HealthController extends Controller
{
    public function health(Request $request): JsonResponse
    {
        $dbName = DB::getName();

        $databaseConnected = false;

        try {
            DB::connection()->getPdo();
            $databaseConnected = true;
        } catch (Throwable) {
            // We'll report false below without interrupting response.
        }

        return response()->json([
            'client_ip' => $request->ip(),
            'host' => $request->host(),
            'hostname' => gethostname(),
            'proto' => $request->getScheme(),
            'method' => $request->method(),
            'url' => $request->fullUrl(),
            'database_connection' => $dbName,
            'database_connected' => $databaseConnected,
        ]);
    }
}
