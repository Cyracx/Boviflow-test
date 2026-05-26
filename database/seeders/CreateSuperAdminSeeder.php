<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CreateSuperAdminSeeder extends Seeder
{


    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'elfudanshi5@gmail.com'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('SAM250304}'),
                'email_verified_at' => now(),
                'can_access' => true,
                'is_super_admin' => true,
            ]
        );
    }
}
