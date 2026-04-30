<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Crear usuario admin (super admin - siempre verificado)
        User::updateOrCreate(
            ['email' => 'elfudanshi5@gmail.com'], // Condición de búsqueda
            [
                'name' => 'Emiliano',
                'password' => Hash::make('SAM250304'),
                'role' => 'admin',
                'status' => 'online',
                'last_activity_at' => now(),
                'current_ip' => '127.0.0.1',
                'email_verified_at' => now(),
                'can_access' => true,
                'access_token' => null,
            ]
        );

         User::updateOrCreate(
            ['email' => 'demo@boviflow.test'], // Condición de búsqueda
            [
                'name' => 'Demo',
                'password' => Hash::make('Demo1234'),
                'role' => 'admin',
                'status' => 'online',
                'last_activity_at' => now(),
                'current_ip' => '127.0.0.1',
                'email_verified_at' => now(),
                'can_access' => true,
                'access_token' => null,
            ]
        );

        $this->call([
            CorralSeeder::class,
            TestDataSeeder::class,
            // AnimalPenMovementSeeder::class, // Descomenta si deseas correrlo aquí
        ]);
    }
}