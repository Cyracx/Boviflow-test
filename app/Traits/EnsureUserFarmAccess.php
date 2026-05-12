<?php

namespace App\Traits;

use App\Models\Farm;
use Illuminate\Support\Facades\Auth;

/**
 * Trait para asegurar que el usuario tiene acceso VERIFICADO a una granja
 * CRÍTICO: Valida permisos ANTES de permitir acceso
 *
 * @mixin \App\Models\User
 */
trait EnsureUserFarmAccess
{
    /**
     * Obtener el farm_id actual y validar que el usuario tiene acceso
     * VALIDACIÓN CRÍTICA: Previene acceso no autorizado a datos de otras granjas
     * 
     * @return int
     * @throws \Symfony\Component\HttpKernel\Exception\HttpException
     */
    public function getUserFarmId(): int
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $requestedFarmId = session('farm_id');

        // Si hay un farm_id en sesión, VALIDAR que el usuario realmente accede a ella
        if ($requestedFarmId) {
            // ⚠️ VALIDACIÓN CRÍTICA: Verificar permisos ANTES de usar
            $farm = Farm::find($requestedFarmId);

            if (!$farm) {
                session()->forget('farm_id');
                abort(404, 'Granja no encontrada');
            }

            // Verificar que el usuario tiene acceso a esta granja
            if (!$this->userHasAccessToFarm($user, $farm)) {
                session()->forget('farm_id');
                abort(403, 'No tienes acceso a esta granja');
            }

            return $requestedFarmId;
        }

        // Si no hay farm_id en sesión, obtener la primera granja del usuario
        $userFarm = $user->ownedFarms()->first() ?? $user->farms()->first();

        if (!$userFarm) {
            abort(403, 'No tienes acceso a ninguna granja registrada');
        }

        // Guardar en sesión para futuras solicitudes
        session(['farm_id' => $userFarm->id]);

        return $userFarm->id;
    }

    /**
     * ⚠️ CRÍTICO: Validar que el usuario tiene acceso a la granja
     * Previene manipulación de session('farm_id')
     */
    private function userHasAccessToFarm($user, Farm $farm): bool
    {
        // El owner siempre tiene acceso
        if ($farm->owner_id === $user->id) {
            return true;
        }

        // Verificar que está en la tabla farm_user
        return $farm->users()
            ->where('user_id', $user->id)
            ->exists();
    }

    /**
     * Verificar que un recurso pertenece a la granja del usuario
     * VALIDACIÓN: Doble-check de farm_id
     * 
     * @param $resource Model con farm_id
     * @return bool
     */
    public function ensureResourceBelongsToUserFarm($resource): bool
    {
        $farmId = $this->getUserFarmId();

        if ($resource->farm_id !== $farmId) {
            abort(403, 'No tienes acceso a este recurso');
        }

        return true;
    }

    /**
     * Obtener la granja actual del usuario
     */
    public function getCurrentUserFarm(): Farm
    {
        $farmId = $this->getUserFarmId();
        return Farm::findOrFail($farmId);
    }
}
