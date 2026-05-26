<?php

namespace App\Traits;

use App\Models\Farm;
use Illuminate\Support\Facades\Auth;



trait EnsureUserFarmAccess
{


    public function getUserFarmId(): int
    {

        $user = Auth::user();
        $requestedFarmId = session('farm_id');


        if ($requestedFarmId) {

            $farm = Farm::find($requestedFarmId);

            if (!$farm) {
                session()->forget('farm_id');
                abort(404, 'Granja no encontrada');
            }


            if (!$this->userHasAccessToFarm($user, $farm)) {
                session()->forget('farm_id');
                abort(403, 'No tienes acceso a esta granja');
            }

            return $requestedFarmId;
        }


        $userFarm = $user->ownedFarms()->first() ?? $user->farms()->first();

        if (!$userFarm) {
            abort(403, 'No tienes acceso a ninguna granja registrada');
        }


        session(['farm_id' => $userFarm->id]);

        return $userFarm->id;
    }



    private function userHasAccessToFarm($user, Farm $farm): bool
    {

        if ($farm->owner_id === $user->id) {
            return true;
        }


        return $farm->users()
            ->where('user_id', $user->id)
            ->exists();
    }



    public function ensureResourceBelongsToUserFarm($resource): bool
    {
        $farmId = $this->getUserFarmId();

        if ($resource->farm_id !== $farmId) {
            abort(403, 'No tienes acceso a este recurso');
        }

        return true;
    }



    public function getCurrentUserFarm(): Farm
    {
        $farmId = $this->getUserFarmId();
        return Farm::findOrFail($farmId);
    }
}
