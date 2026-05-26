<?php

namespace App\Http\Controllers;

use App\Models\Farm;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class FarmController extends Controller
{


    public function index()
    {
        $user = Auth::user();


        $farms = Farm::where('owner_id', $user->id)
            ->orWhereHas('users', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->with('owner:id,name,email')
            ->withCount('animals', 'corrals', 'users')
            ->get()
            ->map(function ($farm) use ($user) {
                return [
                    'id' => $farm->id,
                    'name' => $farm->name,
                    'description' => $farm->description,
                    'location' => $farm->location,
                    'phone' => $farm->phone,
                    'email' => $farm->email,
                    'status' => $farm->status,
                    'subscription_plan' => $farm->subscription_plan,
                    'owner_id' => $farm->owner_id,
                    'owner' => [
                        'id' => $farm->owner->id,
                        'name' => $farm->owner->name,
                        'email' => $farm->owner->email,
                    ],
                    'role' => $farm->getUserRole($user),
                    'animals_count' => $farm->animals_count,
                    'corrals_count' => $farm->corrals_count,
                    'users_count' => $farm->users_count,
                    'created_at' => $farm->created_at,
                ];
            });

        return Inertia::render('farms/index', ['farms' => $farms]);
    }



    public function create()
    {
        return Inertia::render('farms/create');
    }



    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'phone' => 'nullable|string|max:20',
            'location' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'subscription_plan' => 'nullable|in:starter,basic,premium',
        ]);

        $farm = \Illuminate\Support\Facades\DB::transaction(function () use ($validated) {
            $farm = Farm::create([
                ...$validated,
                'owner_id' => Auth::id(),
                'created_by' => Auth::id(),
                'status' => 'active',
            ]);


            $farm->users()->attach(Auth::id(), [
                'role' => 'owner',
                'accepted_at' => now(),
            ]);

            return $farm;
        });

        return redirect()->route('farms.index')->with('success', '¡Granja creada correctamente!');
    }



    public function show(Farm $farm)
    {
        Gate::authorize('view', $farm);

        $farm->load('owner:id,name,email', 'users:id,name,email,pivot');

        return Inertia::render('farms/show', [
            'farm' => [
                'id' => $farm->id,
                'name' => $farm->name,
                'description' => $farm->description,
                'status' => $farm->status,
                'subscription_plan' => $farm->subscription_plan,
                'phone' => $farm->phone,
                'location' => $farm->location,
                'email' => $farm->email,
                'owner' => $farm->owner,
                'users' => $farm->users,
                'created_at' => $farm->created_at,
                'updated_at' => $farm->updated_at,
            ]
        ]);
    }



    public function edit(Farm $farm)
    {
        Gate::authorize('update', $farm);

        return Inertia::render('farms/edit', [
            'farm' => [
                'id' => $farm->id,
                'name' => $farm->name,
                'description' => $farm->description,
                'phone' => $farm->phone,
                'location' => $farm->location,
                'email' => $farm->email,
            ]
        ]);
    }



    public function update(Request $request, Farm $farm)
    {
        Gate::authorize('update', $farm);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'phone' => 'nullable|string|max:20',
            'location' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
        ]);

        $farm->update([
            ...$validated,
            'updated_by' => Auth::id(),
        ]);

        return redirect()->route('farms.show', $farm)->with('success', 'Granja actualizada correctamente');
    }



    public function destroy(Farm $farm)
    {
        Gate::authorize('delete', $farm);

        $farm->delete();

        return redirect()->route('farms.index')->with('success', 'Granja eliminada correctamente');
    }



    public function addUser(Request $request, Farm $farm)
    {
        Gate::authorize('update', $farm);

        $validated = $request->validate([
            'email' => 'required|email|exists:users,email',
            'role' => 'required|in:owner,veterinarian,worker',
        ]);

        $user = User::where('email', $validated['email'])->first();


        if ($farm->users()->where('user_id', $user->id)->exists()) {
            return back()->withErrors(['email' => 'El usuario ya está en esta granja']);
        }

        $farm->users()->attach($user->id, [
            'role' => $validated['role'],
            'invited_at' => now(),
        ]);

        return back()->with('success', 'Usuario agregado correctamente');
    }



    public function updateUserRole(Request $request, Farm $farm, User $user)
    {
        Gate::authorize('update', $farm);

        $validated = $request->validate([
            'role' => 'required|in:owner,veterinarian,worker',
        ]);

        if (!$farm->users()->where('user_id', $user->id)->exists()) {
            abort(404, 'Usuario no encontrado en esta granja');
        }


        if ($farm->owner_id === $user->id) {
            return back()->withErrors(['role' => 'No puedes cambiar el rol del propietario']);
        }

        $farm->users()->updateExistingPivot($user->id, [
            'role' => $validated['role'],
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Rol actualizado correctamente');
    }



    public function removeUser(Farm $farm, User $user)
    {
        Gate::authorize('update', $farm);


        if ($farm->owner_id === $user->id) {
            return back()->withErrors(['user' => 'No puedes remover al propietario']);
        }


        if (Auth::id() === $user->id && Auth::id() !== $farm->owner_id) {
            return back()->withErrors(['user' => 'No puedes removerte a ti mismo']);
        }

        $farm->users()->detach($user->id);

        return back()->with('success', 'Usuario removido de la granja');
    }



    public function switchFarm(Farm $farm)
    {
        if (!$farm->hasUserAccess(Auth::user())) {
            abort(403, 'No tienes acceso a esta granja');
        }

        session(['farm_id' => $farm->id]);

        return redirect()->route('dashboard')->with('success', 'Granja cambiada a: ' . $farm->name);
    }
}
