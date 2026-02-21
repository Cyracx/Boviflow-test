<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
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

        $users = User::orderBy('created_at', 'desc')->get();

        return Inertia::render('users/index', [
            'users' => $users,
        ]);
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
            return redirect()->route('users.index')->with('error', 'No puedes eliminar tu propia cuenta.');
        }

        $user->delete();

        return redirect()->route('users.index')->with('success', 'Usuario eliminado exitosamente.');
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
}
