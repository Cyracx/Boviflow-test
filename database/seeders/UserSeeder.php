<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Crear usuario admin principal
        User::updateOrCreate(
            ['email' => 'elfudanshi5@gmail.com'],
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

        // Crear usuario demo
        User::updateOrCreate(
            ['email' => 'demo@boviflow.test'],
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

        $this->command->info('Usuarios creados exitosamente.');
    }
}
