<?php

namespace App\Http\Controllers;

use App\Models\AlertNotification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class AlertController extends Controller
{
    /**
     * Obtener alertas no leídas del usuario autenticado
     */
    public function unread(): JsonResponse
    {
        // Cache de 10 segundos
        $cacheKey = 'alerts.unread.' . Auth::id();

        $alerts = cache()->remember($cacheKey, 10, function () {
            return AlertNotification::where('user_id', Auth::id())
                ->whereNull('read_at')
                ->orderByDesc('created_at')
                ->limit(50)
                ->select(['id', 'animal_id', 'level', 'title', 'message', 'type', 'created_at']) // Solo columnas necesarias
                ->with('animal:id,ear_number') // Eager load solo lo necesario
                ->get()
                ->map(function ($alert) {
                    return [
                        'id' => $alert->id,
                        'animal_id' => $alert->animal_id,
                        'animal_ear_number' => $alert->animal?->ear_number,
                        'level' => $alert->level->value,
                        'title' => $alert->title,
                        'message' => $alert->message,
                        'type' => $alert->type,
                        'created_at' => $alert->created_at,
                    ];
                });
        });

        return response()->json([
            'count' => count($alerts),
            'alerts' => $alerts,
        ]);
    }

    /**
     * Obtener todas las alertas con paginación
     */
    public function index(Request $request): JsonResponse
    {
        $query = AlertNotification::where('user_id', Auth::id())
            ->orderByDesc('created_at');

        // Filtrar por nivel
        if ($request->has('level')) {
            $query->where('level', $request->get('level'));
        }

        // Filtrar por tipo
        if ($request->has('type')) {
            $query->where('type', $request->get('type'));
        }

        // Mostrar solo no leídas
        if ($request->boolean('unread_only')) {
            $query->whereNull('read_at');
        }

        $alerts = $query->paginate(25);

        return response()->json($alerts);
    }

    /**
     * Marcar alerta como leída
     */
    public function markAsRead(AlertNotification $alert): JsonResponse
    {
        if ($alert->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $alert->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Alert marked as read',
        ]);
    }

    /**
     * Marcar todas las alertas como leídas
     */
    public function markAllAsRead(): JsonResponse
    {
        AlertNotification::where('user_id', Auth::id() ?? 1)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'All alerts marked as read',
        ]);
    }

    /**
     * Obtener estadísticas de alertas
     */
    public function stats(): JsonResponse
    {
        $userId = Auth::id() ?? 1;

        $stats = [
            'total' => AlertNotification::where('user_id', $userId)->count(),
            'unread' => AlertNotification::where('user_id', $userId)
                ->whereNull('read_at')
                ->count(),
            'critical' => AlertNotification::where('user_id', $userId)
                ->where('level', 'critical')
                ->count(),
            'high' => AlertNotification::where('user_id', $userId)
                ->where('level', 'high')
                ->count(),
            'by_type' => AlertNotification::where('user_id', $userId)
                ->selectRaw('type, COUNT(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type'),
        ];

        return response()->json($stats);
    }

    /**
     * Eliminar alerta
     */
    public function destroy(AlertNotification $alert): JsonResponse
    {
        if ($alert->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $alert->delete();

        return response()->json([
            'success' => true,
            'message' => 'Alert deleted',
        ]);
    }
}
