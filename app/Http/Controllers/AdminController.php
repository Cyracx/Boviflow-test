<?php

namespace App\Http\Controllers;

use App\Enums\FarmStatus;
use App\Models\AuditLog;
use App\Models\Farm;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class AdminController extends Controller
{
    /**
     * Dashboard principal del admin
     */
    public function dashboard()
    {
        $stats = \Illuminate\Support\Facades\Cache::remember('admin:stats', 300, function () {
            return [
                'total_farms' => Farm::count(),
                'total_users' => User::count(),
                'total_animals' => \App\Models\Animal::count(),
                'active_farms' => Farm::where('status', 'active')->count(),
                'super_admins' => User::where('is_super_admin', true)->count(),
            ];
        });

        $recentFarms = Farm::with('owner:id,name,email')
            ->withCount('users', 'animals')
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($farm) {
                return [
                    'id' => $farm->id,
                    'name' => $farm->name,
                    'owner' => $farm->owner->name,
                    'status' => $farm->status,
                    'plan' => $farm->subscription_plan,
                    'users_count' => $farm->users_count,      // ✅ Disponible del withCount
                    'animals_count' => $farm->animals_count,  // ✅ Disponible del withCount
                    'created_at' => $farm->created_at->format('d/m/Y H:i'),
                ];
            });

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'recentFarms' => $recentFarms,
        ]);
    }

    /**
     * Listar todas las granjas
     */
    public function farms(Request $request)
    {
        $query = Farm::with('owner:id,name,email')
            ->withCount('users', 'animals');

        // Búsqueda (agrupada para no romper filtros adicionales como status)
        if ($request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhereHas('owner', function ($q2) use ($search) {
                        $q2->where('name', 'like', "%{$search}%");
                    });
            });
        }

        // Filtro por estado
        if ($request->status) {
            $query->where('status', $request->status);
        }

        // Ordenamiento (whitelist de columnas para evitar enumeración)
        $allowedOrderBy = ['created_at', 'name', 'status', 'animals_count', 'users_count'];
        $allowedDirections = ['asc', 'desc'];
        $orderBy = in_array($request->orderBy, $allowedOrderBy) ? $request->orderBy : 'created_at';
        $orderDirection = in_array($request->orderDirection, $allowedDirections) ? $request->orderDirection : 'desc';
        $query->orderBy($orderBy, $orderDirection);

        $farms = $query->paginate(15);

        return Inertia::render('admin/farms', [
            'farms' => $farms->through(fn($farm) => [
                'id' => $farm->id,
                'name' => $farm->name,
                'description' => $farm->description,
                'location' => $farm->location,
                'phone' => $farm->phone,
                'email' => $farm->email,
                'status' => $farm->status,
                'subscription_plan' => $farm->subscription_plan,
                'owner' => [
                    'id' => $farm->owner->id,
                    'name' => $farm->owner->name,
                    'email' => $farm->owner->email,
                ],
                'users_count' => $farm->users_count,
                'animals_count' => $farm->animals_count,
                'created_at' => $farm->created_at->format('d/m/Y'),
            ]),
            'filters' => [
                'search' => $request->search,
                'status' => $request->status,
            ],
        ]);
    }

    /**
     * Listar todos los usuarios
     */
    public function users(Request $request)
    {
        $query = User::query();

        // Búsqueda (agrupada para no romper filtros adicionales como type)
        if ($request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Filtro por rol
        if ($request->type) {
            if ($request->type === 'super_admin') {
                $query->where('is_super_admin', true);
            } elseif ($request->type === 'regular') {
                $query->where('is_super_admin', false);
            }
        }

        $query->orderBy('created_at', 'desc');

        $query->withCount('farms');
        $users = $query->paginate(20);

        return Inertia::render('admin/users', [
            'users' => $users->through(fn($user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'is_super_admin' => $user->is_super_admin,
                'email_verified_at' => $user->email_verified_at,
                'can_access' => $user->can_access,
                'created_at' => $user->created_at->format('d/m/Y H:i'),
                'farms_count' => $user->farms_count,
            ]),
            'filters' => [
                'search' => $request->search,
                'type' => $request->type,
            ],
        ]);
    }

    /**
     * Cambiar estado de una granja
     */
    public function updateFarmStatus(Farm $farm, Request $request)
    {
        $request->validate([
            'status' => ['required', 'string', function ($attribute, $value, $fail) {
                if (!in_array($value, array_map(fn($case) => $case->value, FarmStatus::cases()))) {
                    $fail('El estado debe ser: active, trial o suspended');
                }
            }],
        ]);

        $newStatus = FarmStatus::from($request->status);
        $currentStatus = FarmStatus::from($farm->status);

        // ⚠️ Validar que la transición es permitida
        if (!$currentStatus->canTransitionTo($newStatus)) {
            return back()->withErrors([
                'status' => "No se puede cambiar de {$currentStatus->label()} a {$newStatus->label()}"
            ]);
        }

        $oldStatus = $farm->status;
        $farm->update(['status' => $newStatus->value]);

        // ✅ Auditoría: registrar cambio de estado sensible
        AuditLog::log(
            Auth::user(),
            AuditLog::ACTION_STATUS_CHANGE,
            'Farm',
            $farm->id,
            [
                'old_status' => $oldStatus,
                'new_status' => $newStatus->value,
            ],
            FarmStatus::transitionReason(FarmStatus::from($oldStatus), $newStatus)
        );

        return back()->with('success', "Estado actualizado a {$newStatus->label()}");
    }

    /**
     * Cambiar un usuario a super admin
     */
    public function makeUserSuperAdmin(User $user)
    {
        $user->update(['is_super_admin' => true]);

        return back()->with('success', "$user->name ahora es Super Admin");
    }

    /**
     * Remover super admin de un usuario
     */
    public function removeSuperAdminFromUser(User $user)
    {
        if ($user->id === Auth::id()) {
            return back()->with('error', 'No puedes remover tu propio acceso de super admin');
        }

        $user->update(['is_super_admin' => false]);

        return back()->with('success', "$user->name ya no es Super Admin");
    }

    /**
     * Mostrar configuración del super admin
     */
    public function settings()
    {
        $user = Auth::user();

        return Inertia::render('admin/settings', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'is_super_admin' => $user->is_super_admin,
            ],
        ]);
    }

    /**
     * Actualizar configuración del super admin
     */
    public function updateSettings(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'password' => 'nullable|min:8|confirmed',
            'current_password' => 'required_with:password|current_password',
        ]);

        $user->name = $validated['name'];
        $user->email = $validated['email'];

        if ($request->filled('password')) {
            $user->password = \Illuminate\Support\Facades\Hash::make($validated['password']);
        }

        $user->save();

        return back()->with('success', 'Configuración actualizada correctamente');
    }

    /**
     * Impersonar al propietario de una granja
     */
    public function impersonateFarm(Farm $farm)
    {
        $owner = $farm->owner;

        if (!$owner) {
            return back()->withErrors(['error' => 'Esta granja no tiene propietario']);
        }

        if (!$owner->can_access) {
            return back()->withErrors(['error' => 'El propietario de esta granja no tiene acceso confirmado']);
        }

        // Guardar el ID del admin original en sesión
        session([
            'impersonating_as' => $owner->id,
            'impersonator_id'  => Auth::id(),
            'impersonated_farm_id' => $farm->id,
            'impersonated_farm_name' => $farm->name,
            'farm_id' => $farm->id,
        ]);

        Auth::loginUsingId($owner->id);

        return redirect()->route('dashboard');
    }

    /**
     * Salir de la impersonación y volver al panel admin
     */
    public function leaveImpersonation()
    {
        $adminId = session('impersonator_id');

        if (!$adminId) {
            // No hay impersonación activa; simplemente redirigir
            return redirect()->route('admin.dashboard');
        }

        // Verificar que el administrador original existe y es super admin
        $admin = \App\Models\User::find($adminId);
        if (!$admin || !$admin->is_super_admin) {
            session()->forget(['impersonating_as', 'impersonator_id', 'impersonated_farm_id', 'impersonated_farm_name', 'farm_id']);
            Auth::logout();
            session()->invalidate();
            session()->regenerateToken();
            return redirect()->route('login');
        }

        // Limpiar datos de impersonación
        session()->forget(['impersonating_as', 'impersonator_id', 'impersonated_farm_id', 'impersonated_farm_name', 'farm_id']);

        Auth::loginUsingId($adminId);

        return redirect()->route('admin.farms');
    }

    /**
     * Ver logs en tiempo real
     */
    public function logs()
    {
        $logFile = storage_path('logs/laravel.log');
        $logs = [];

        if (file_exists($logFile)) {
            // Leer sólo los últimos 512 KB para no agotar memoria con archivos grandes
            $maxBytes = 512 * 1024;
            $size = filesize($logFile);
            $handle = fopen($logFile, 'r');
            if ($handle) {
                if ($size > $maxBytes) {
                    fseek($handle, -$maxBytes, SEEK_END);
                    // Avanzar al siguiente salto de línea para no leer entrada truncada
                    fgets($handle);
                }
                $content = stream_get_contents($handle);
                fclose($handle);

                preg_match_all('/\[.*?\].*?(?=\[|$)/s', $content, $matches);
                $logs = array_slice($matches[0], -100);
                $logs = array_reverse($logs);
            }
        }

        return Inertia::render('admin/logs', [
            'logs' => $logs,
        ]);
    }
}
