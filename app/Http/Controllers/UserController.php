<?php

namespace App\Http\Controllers;

use App\Jobs\SendVerificationCodeJob;
use App\Models\Farm;
use App\Models\User;
use App\Models\VerificationCode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class UserController extends Controller
{


    private function getCurrentFarm(): ?Farm
    {
        $farmId = session('farm_id');
        if (!$farmId) return null;
        $farm = Farm::find($farmId);
        if (!$farm) return null;
        return $farm;
    }

    private function isFarmOwner(?Farm $farm): bool
    {
        $user = Auth::user();
        return $farm && $farm->owner_id === $user->id;
    }



    public function index()
    {
        $currentUser = Auth::user();
        $farm = $this->getCurrentFarm();
        $isFarmOwner = $this->isFarmOwner($farm);

        if (!$currentUser->is_super_admin && !$isFarmOwner) {
            abort(403, 'No autorizado');
        }

        if ($isFarmOwner && !$currentUser->is_super_admin) {

            $users = $farm->users()
                ->orderBy('name')
                ->get()
                ->map(function ($u) use ($farm) {
                    return [
                        'id' => $u->id,
                        'name' => $u->name,
                        'last_name' => $u->last_name,
                        'email' => $u->email,
                        'role' => $u->pivot->role,
                        'status' => $u->status ?? 'offline',
                        'last_activity_at' => $u->last_activity_at,
                        'is_online' => method_exists($u, 'isOnline') ? $u->isOnline() : false,
                        'created_at' => $u->created_at,
                        'is_owner' => $farm->owner_id === $u->id,
                    ];
                });
        } else {

            $users = User::query()
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function ($u) {
                    return [
                        'id' => $u->id,
                        'name' => $u->name,
                        'last_name' => $u->last_name,
                        'email' => $u->email,
                        'role' => $u->role,
                        'status' => $u->status ?? 'offline',
                        'last_activity_at' => $u->last_activity_at,
                        'is_online' => method_exists($u, 'isOnline') ? $u->isOnline() : false,
                        'created_at' => $u->created_at,
                        'is_owner' => false,
                    ];
                });
        }

        return Inertia::render('users/index', [
            'users' => $users,
            'farmId' => $farm?->id,
            'isFarmOwner' => $isFarmOwner,
        ]);
    }



    public function edit(User $user)
    {
        $currentUser = Auth::user();
        $farm = $this->getCurrentFarm();
        $isFarmOwner = $this->isFarmOwner($farm);

        if (!$currentUser->is_super_admin && !$isFarmOwner && $currentUser->id !== $user->id) {
            abort(403, 'No autorizado');
        }

        return Inertia::render('users/edit', [
            'user' => $user,
        ]);
    }



    public function update(Request $request, User $user)
    {
        $currentUser = Auth::user();
        $farm = $this->getCurrentFarm();
        $isFarmOwner = $this->isFarmOwner($farm);

        if (!$currentUser->is_super_admin && !$isFarmOwner && $currentUser->id !== $user->id) {
            abort(403, 'No autorizado');
        }

        $rules = [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
        ];


        if ($currentUser->is_super_admin) {
            $rules['role'] = 'sometimes|in:admin,user,veterinarian';
        }


        if ($request->filled('password')) {
            $rules['password'] = ['required', Password::default()];
        }

        $validated = $request->validate($rules);

        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        }

        $user->update($validated);

        return redirect()->route('users.index')->with('success', 'Usuario actualizado exitosamente.');
    }



    public function store(Request $request)
    {
        $currentUser = Auth::user();
        $farm = $this->getCurrentFarm();
        $isFarmOwner = $this->isFarmOwner($farm);

        if (!$currentUser->is_super_admin && !$isFarmOwner) {
            abort(403, 'No autorizado');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'role' => 'required|in:owner,veterinarian,worker',
        ]);


        $verificationCode = \Illuminate\Support\Facades\DB::transaction(function () use ($validated, $farm) {

            $newUser = User::create([
                'name' => $validated['name'],
                'last_name' => $validated['last_name'],
                'email' => $validated['email'],
                'role' => 'user',
                'password' => Hash::make('temporary_' . uniqid()),
            ]);


            if ($farm) {
                $farm->users()->attach($newUser->id, [
                    'role' => $validated['role'],
                    'invited_at' => now(),
                ]);
            }


            return VerificationCode::createForEmail($validated['email']);
        });


        SendVerificationCodeJob::dispatchAfterResponse($validated['email'], $validated['name']);

        return redirect()->route('users.index')->with('success', 'Usuario creado. Se envió un código de verificación a ' . $validated['email']);
    }



    public function destroy(User $user)
    {
        $currentUser = Auth::user();
        $farm = $this->getCurrentFarm();
        $isFarmOwner = $this->isFarmOwner($farm);

        if (!$currentUser->is_super_admin && !$isFarmOwner) {
            abort(403, 'No autorizado');
        }

        if ($user->id === $currentUser->id) {
            throw ValidationException::withMessages([
                'error' => [__('users.cannot_delete_own_account')],
            ]);
        }


        if ($isFarmOwner && !$currentUser->is_super_admin) {
            if ($farm->owner_id === $user->id) {
                throw ValidationException::withMessages([
                    'error' => ['No puedes remover al propietario de la granja.'],
                ]);
            }
            $farm->users()->detach($user->id);
            return redirect()->route('users.index')->with('success', 'Usuario removido de la granja.');
        }


        if ($user->protected_from_deletion ?? false) {
            throw ValidationException::withMessages([
                'error' => [__('users.user_protected_from_deletion')],
            ]);
        }

        try {
            $user->delete();
            return redirect()->route('users.index')->with('success', __('users.user_deleted_successfully'));
        } catch (\Exception $e) {
            throw ValidationException::withMessages([
                'error' => [__('users.user_deletion_failed') . ': ' . $e->getMessage()],
            ]);
        }
    }



    public function updateRole(Request $request, User $user)
    {
        $currentUser = Auth::user();
        $farm = $this->getCurrentFarm();
        $isFarmOwner = $this->isFarmOwner($farm);

        if (!$currentUser->is_super_admin && !$isFarmOwner) {
            abort(403, 'No autorizado');
        }

        if ($user->id === $currentUser->id) {
            return redirect()->route('users.index')->with('error', 'No puedes cambiar tu propio rol.');
        }

        $validated = $request->validate([
            'role' => 'required|in:owner,veterinarian,worker',
        ]);


        if ($isFarmOwner && !$currentUser->is_super_admin) {
            if ($farm->owner_id === $user->id) {
                return redirect()->route('users.index')->with('error', 'No puedes cambiar el rol del propietario.');
            }
            $farm->users()->updateExistingPivot($user->id, ['role' => $validated['role']]);
        } else {
            $user->update(['role' => $validated['role']]);
        }

        return redirect()->route('users.index')->with('success', 'Rol actualizado exitosamente.');
    }



    public function getUsers()
    {
        $currentUser = Auth::user();
        $farm = $this->getCurrentFarm();
        $isFarmOwner = $this->isFarmOwner($farm);

        if (!$currentUser->is_super_admin && !$isFarmOwner) {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        if ($isFarmOwner && !$currentUser->is_super_admin) {
            $users = $farm->users()->orderBy('name')->get()->map(fn($u) => [
                'id' => $u->id,
                'name' => $u->name,
                'last_name' => $u->last_name,
                'email' => $u->email,
                'role' => $u->pivot->role,
                'status' => $u->status ?? 'offline',
                'is_online' => method_exists($u, 'isOnline') ? $u->isOnline() : false,
                'last_activity_at' => $u->last_activity_at,
                'created_at' => $u->created_at,
            ]);
        } else {
            $users = User::query()->orderBy('created_at', 'desc')->get()->map(fn($u) => [
                'id' => $u->id,
                'name' => $u->name,
                'last_name' => $u->last_name,
                'email' => $u->email,
                'role' => $u->role,
                'status' => $u->status ?? 'offline',
                'is_online' => method_exists($u, 'isOnline') ? $u->isOnline() : false,
                'last_activity_at' => $u->last_activity_at,
                'created_at' => $u->created_at,
            ]);
        }

        return response()->json($users);
    }
}
