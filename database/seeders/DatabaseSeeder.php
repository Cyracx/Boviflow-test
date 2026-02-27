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
        // Crear usuario admin
        User::create([
            'name' => 'Emiliano',
            'email' => 'ashraahx@gmail.com',
            'password' => Hash::make('SAM250304'),
            'role' => 'admin',
            'status' => 'online',
            'last_activity_at' => now(),
            'current_ip' => '127.0.0.1',
        ]);

    }
}
