<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class UserController extends Controller
{
    /**
     * Mostrar lista de usuarios (solo para admin)
     */
    public function index()
    {
        $user = Auth::user();
        
        if (!$user || $user->role !== 'admin') {
            abort(403, 'No autorizado');
        }

        $users = User::query()
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'status' => $user->status,
                    'last_activity_at' => $user->last_activity_at,
                    'is_online' => $user->isOnline(),
                    'created_at' => $user->created_at,
                ];
            });

        return Inertia::render('users/index', [
            'users' => $users,
        ]);
    }

    /**
     * Mostrar formulario para editar usuario
     */
    public function edit(User $user)
    {
        $currentUser = Auth::user();
        
        if (!$currentUser || ($currentUser->role !== 'admin' && $currentUser->id !== $user->id)) {
            abort(403, 'No autorizado');
        }

        return Inertia::render('users/edit', [
            'user' => $user,
        ]);
    }

    /**
     * Actualizar datos de usuario
     */
    public function update(Request $request, User $user)
    {
        $currentUser = Auth::user();
        
        if (!$currentUser || ($currentUser->role !== 'admin' && $currentUser->id !== $user->id)) {
            abort(403, 'No autorizado');
        }

        $rules = [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
        ];

        // Solo admin puede cambiar el rol
        if ($currentUser->role === 'admin') {
            $rules['role'] = 'sometimes|in:admin,user';
        }

        // Si el usuario proporciona una nueva contraseña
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

    /**
     * Guardar un nuevo usuario (solo para admin)
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        
        if (!$user || $user->role !== 'admin') {
            abort(403, 'No autorizado');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', Password::default()],
            'role' => 'required|in:admin,user',
        ]);

        $validated['password'] = Hash::make($validated['password']);

        User::create($validated);

        return redirect()->route('users.index')->with('success', 'Usuario creado exitosamente.');
    }

    /**
     * Eliminar un usuario (solo para admin)
     */
    public function destroy(User $user)
    {
        $currentUser = Auth::user();
        
        if (!$currentUser || $currentUser->role !== 'admin') {
            abort(403, 'No autorizado');
        }

        // Prevenir que el usuario elimine su propia cuenta
        if ($user->id === $currentUser->id) {
            throw ValidationException::withMessages([
                'error' => [__('users.cannot_delete_own_account')],
            ]);
        }

        // Prevenir la eliminación si el usuario está protegido
        if ($user->protected_from_deletion) {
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

    /**
     * Actualizar rol de usuario (solo para admin)
     */
    public function updateRole(Request $request, User $user)
    {
        $currentUser = Auth::user();
        
        if (!$currentUser || $currentUser->role !== 'admin') {
            abort(403, 'No autorizado');
        }

        // Prevenir que el usuario cambie su propio rol
        if ($user->id === $currentUser->id) {
            return redirect()->route('users.index')->with('error', 'No puedes cambiar tu propio rol.');
        }

        $validated = $request->validate([
            'role' => 'required|in:admin,user',
        ]);

        $user->update($validated);

        return redirect()->route('users.index')->with('success', 'Rol del usuario actualizado exitosamente.');
    }

    /**
     * Obtener lista de usuarios con estado como JSON (para actualizaciones en tiempo real)
     */
    public function getUsers()
    {
        $currentUser = Auth::user();
        
        if (!$currentUser || $currentUser->role !== 'admin') {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        $users = User::query()
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'status' => $user->status,
                    'is_online' => $user->isOnline(),
                    'last_activity_at' => $user->last_activity_at,
                    'created_at' => $user->created_at,
                ];
            });

        return response()->json($users);
    }
}

