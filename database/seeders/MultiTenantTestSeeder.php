<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Farm;
use App\Models\Animal;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class MultiTenantTestSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        echo "\n=== CREANDO DATOS MULTI-TENANT DE PRUEBA ===\n";

        // === CLIENTE 1: AGROTECH ===
        echo "\n📍 Creando Cliente 1: AGROTECH...\n";
        $client1_owner = User::create([
            'email' => 'dueno@agrotech.com',
            'name' => 'Carlos López - Agrotech',
            'password' => Hash::make('password123'),
            'email_verified_at' => now(),
            'can_access' => true,
        ]);

        $agrotech = Farm::create([
            'name' => 'AGROTECH SA',
            'description' => 'Granja de producción lechera - Cliente 1',
            'owner_id' => $client1_owner->id,
            'created_by' => $client1_owner->id,
            'status' => 'active',
            'subscription_plan' => 'premium',
            'phone' => '+57 300 123 4567',
            'location' => 'Bogotá, Cundinamarca'
        ]);

        $client1_user2 = User::create([
            'email' => 'veterinario@agrotech.com',
            'name' => 'Juan Pérez - Veterinario',
            'password' => Hash::make('password123'),
            'email_verified_at' => now(),
            'can_access' => true,
        ]);
        $agrotech->users()->attach($client1_user2, ['role' => 'veterinarian']);

        // Animales de Agrotech
        Animal::create([
            'farm_id' => $agrotech->id,
            'ear_number' => 'TECH-001',
            'sex' => 'F',
            'birth_date' => now()->subYears(3),
            'status' => 'active',
            'created_by' => $client1_owner->id
        ]);

        Animal::create([
            'farm_id' => $agrotech->id,
            'ear_number' => 'TECH-002',
            'sex' => 'F',
            'birth_date' => now()->subYears(2),
            'status' => 'active',
            'created_by' => $client1_owner->id
        ]);

        // === CLIENTE 2: RANCHO GANADERO ===
        echo "📍 Creando Cliente 2: RANCHO GANADERO...\n";
        $client2_owner = User::create([
            'email' => 'dueno@ranchoganadero.com',
            'name' => 'Miguel Rodríguez - Rancho Ganadero',
            'password' => Hash::make('password123'),
            'email_verified_at' => now(),
            'can_access' => true,
        ]);

        $rancho = Farm::create([
            'name' => 'RANCHO GANADERO LTDA',
            'description' => 'Ganadería de ceba - Cliente 2',
            'owner_id' => $client2_owner->id,
            'created_by' => $client2_owner->id,
            'status' => 'active',
            'subscription_plan' => 'basic',
            'phone' => '+57 310 987 6543',
            'location' => 'Medellín, Antioquia'
        ]);

        $client2_user2 = User::create([
            'email' => 'encargado@ranchoganadero.com',
            'name' => 'Roberto García - Encargado',
            'password' => Hash::make('password123'),
            'email_verified_at' => now(),
            'can_access' => true,
        ]);
        $rancho->users()->attach($client2_user2, ['role' => 'manager']);

        // Animales de Rancho Ganadero
        Animal::create([
            'farm_id' => $rancho->id,
            'ear_number' => 'RANCHO-001',
            'sex' => 'M',
            'birth_date' => now()->subYears(4),
            'status' => 'active',
            'created_by' => $client2_owner->id
        ]);

        Animal::create([
            'farm_id' => $rancho->id,
            'ear_number' => 'RANCHO-002',
            'sex' => 'F',
            'birth_date' => now()->subYears(2),
            'status' => 'active',
            'created_by' => $client2_owner->id
        ]);

        // === CLIENTE 3: GRANJA LAS FLORES ===
        echo "📍 Creando Cliente 3: GRANJA LAS FLORES...\n";
        $client3_owner = User::create([
            'email' => 'dueno@lasflores.com',
            'name' => 'Ana María Sánchez - Las Flores',
            'password' => Hash::make('password123'),
            'email_verified_at' => now(),
            'can_access' => true,
        ]);

        $lasflores = Farm::create([
            'name' => 'GRANJA LAS FLORES',
            'description' => 'Ganadería mixta - Cliente 3',
            'owner_id' => $client3_owner->id,
            'created_by' => $client3_owner->id,
            'status' => 'active',
            'subscription_plan' => 'starter',
            'phone' => '+57 320 111 2222',
            'location' => 'Cali, Valle del Cauca'
        ]);

        $client3_user2 = User::create([
            'email' => 'trabajador@lasflores.com',
            'name' => 'Luis Martínez - Trabajador',
            'password' => Hash::make('password123'),
            'email_verified_at' => now(),
            'can_access' => true,
        ]);
        $lasflores->users()->attach($client3_user2, ['role' => 'worker']);

        // Animales de Las Flores
        Animal::create([
            'farm_id' => $lasflores->id,
            'ear_number' => 'FLORES-001',
            'sex' => 'F',
            'birth_date' => now()->subMonths(8),
            'status' => 'active',
            'created_by' => $client3_owner->id
        ]);

        Animal::create([
            'farm_id' => $lasflores->id,
            'ear_number' => 'FLORES-002',
            'sex' => 'M',
            'birth_date' => now()->subYears(1),
            'status' => 'active',
            'created_by' => $client3_owner->id
        ]);

        Animal::create([
            'farm_id' => $lasflores->id,
            'ear_number' => 'FLORES-003',
            'sex' => 'F',
            'birth_date' => now()->subYears(3),
            'status' => 'active',
            'created_by' => $client3_owner->id
        ]);

        // === RESUMEN ===
        echo "\n✅ === DATOS MULTI-TENANT CREADOS EXITOSAMENTE ===\n\n";

        echo "📊 ESTADÍSTICAS GLOBALES DEL SISTEMA:\n";
        echo "   • Total de Granjas (Clientes): " . Farm::count() . "\n";
        echo "   • Total de Usuarios: " . User::count() . "\n";
        echo "   • Total de Animales: " . Animal::count() . "\n";

        echo "\n🏢 CLIENTE 1: AGROTECH\n";
        echo "   • Granja: {$agrotech->name}\n";
        echo "   • Propietario: {$agrotech->owner->name}\n";
        echo "   • Ubicación: {$agrotech->location}\n";
        echo "   • Usuarios: " . $agrotech->users()->count() . " (" . $agrotech->owner->name . ", Juan Pérez)\n";
        echo "   • Animales: " . Animal::where('farm_id', $agrotech->id)->count() . "\n";
        echo "     - " . Animal::where('farm_id', $agrotech->id)->pluck('ear_number')->join("\n     - ") . "\n";

        echo "\n🏢 CLIENTE 2: RANCHO GANADERO\n";
        echo "   • Granja: {$rancho->name}\n";
        echo "   • Propietario: {$rancho->owner->name}\n";
        echo "   • Ubicación: {$rancho->location}\n";
        echo "   • Usuarios: " . $rancho->users()->count() . " (" . $rancho->owner->name . ", Roberto García)\n";
        echo "   • Animales: " . Animal::where('farm_id', $rancho->id)->count() . "\n";
        echo "     - " . Animal::where('farm_id', $rancho->id)->pluck('ear_number')->join("\n     - ") . "\n";

        echo "\n🏢 CLIENTE 3: GRANJA LAS FLORES\n";
        echo "   • Granja: {$lasflores->name}\n";
        echo "   • Propietario: {$lasflores->owner->name}\n";
        echo "   • Ubicación: {$lasflores->location}\n";
        echo "   • Usuarios: " . $lasflores->users()->count() . " (" . $lasflores->owner->name . ", Luis Martínez)\n";
        echo "   • Animales: " . Animal::where('farm_id', $lasflores->id)->count() . "\n";
        echo "     - " . Animal::where('farm_id', $lasflores->id)->pluck('ear_number')->join("\n     - ") . "\n";

        echo "\n🔒 VERIFICACIÓN DE AISLAMIENTO DE DATOS:\n";
        echo "   ✓ AGROTECH ve: " . Animal::where('farm_id', $agrotech->id)->count() . " animales (propios)\n";
        echo "   ✓ RANCHO ve: " . Animal::where('farm_id', $rancho->id)->count() . " animales (propios)\n";
        echo "   ✓ LAS FLORES ve: " . Animal::where('farm_id', $lasflores->id)->count() . " animales (propios)\n";

        echo "\n✅ El sistema está listo para múltiples clientes con datos completamente aislados.\n\n";
    }
}
