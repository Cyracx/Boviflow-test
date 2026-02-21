<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Crear usuario admin
        User::create([
            'name' => 'Emiliano',
            'email' => 'ashraahx@gmail.com',
            'password' => Hash::make('SAM250304'),
            'role' => 'admin',
        ]);
    }
}
