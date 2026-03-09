<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Crear usuario admin principal
        User::create([
            'name' => 'Emiliano',
            'email' => 'ashraahx@gmail.com',
            'password' => Hash::make('SAM250304'),
            'role' => 'admin',
            'status' => 'online',
            'last_activity_at' => now(),
            'current_ip' => '127.0.0.1',
        ]);

        // Crear usuario demo para portafolio
        User::create([
            'name' => 'Demo User',
            'email' => 'demo@boviflow.test',
            'password' => Hash::make('demo123456'),
            'role' => 'user',
            'status' => 'online',
            'last_activity_at' => now(),
            'current_ip' => '127.0.0.1',
        ]);
    }
}
