<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\FoodInventory;
use App\Models\MedicineInventory;
use Illuminate\Database\Seeder;

class InventorySeeder extends Seeder
{
    public function run(): void
    {
        $adminUser = User::where('role', 'admin')->first();

        if (!$adminUser) {
            $this->command->error('No se encontró un usuario admin. Corre el UserSeeder primero.');
            return;
        }

        // Food Inventory
        $foodNames = ['Heno de alfalfa', 'Grano de maíz', 'Ensilaje de maíz', 'Concentrado balanceado', 'Paja', 'Heno de pasto mixto', 'Sorgo forrajero', 'Avena'];
        $foodTypes = ['hay', 'grain', 'silage', 'supplement', 'formula', 'other'];
        $foodSuppliers = ['Granja Del Valle', 'Agrocomercial S.A.', 'Distributora Agrícola', 'Proveedora del Campo', 'La Mejor Cosecha'];

        for ($i = 0; $i < 15; $i++) {
            $quantityKg = rand(100, 1000);
            $unitPrice = rand(5, 50);
            FoodInventory::create([
                'user_id' => $adminUser->id,
                'name' => $foodNames[array_rand($foodNames)],
                'description' => 'Alimento para ganado de calidad',
                'type' => $foodTypes[array_rand($foodTypes)],
                'quantity_kg' => $quantityKg,
                'unit_price' => $unitPrice,
                'total_value' => $quantityKg * $unitPrice,
                'supplier' => $foodSuppliers[array_rand($foodSuppliers)],
                'purchase_date' => now()->subDays(rand(5, 60)),
                'expiration_date' => now()->addDays(rand(30, 180)),
                'status' => 'available',
                'notes' => 'Stock de alimentación',
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]);
        }

        // Medicine Inventory
        $medicineNames = ['Vacuna contra Fiebre Aftosa', 'Antibiótico (Oxitetraciclina)', 'Desparasitante (Albendazol)', 'Vitaminas A, D, E', 'Inyectable antiinflamatorio', 'Pomada cicatrizante', 'Solución bucal'];
        $medicineTypes = ['vaccine', 'antibiotic', 'dewormer', 'vitamin', 'treatment', 'treatment', 'other'];
        $medicineSuppliers = ['Farmacéutica Veterinaria', 'Laboratorio de Salud Animal', 'Distribuidora de Medicinas', 'Suministros Veterinarios S.A.', 'La Botica del Rancho'];

        for ($i = 0; $i < 20; $i++) {
            $quantity = rand(10, 500);
            $unitPrice = rand(5, 150);
            MedicineInventory::create([
                'user_id' => $adminUser->id,
                'name' => $medicineNames[array_rand($medicineNames)],
                'description' => 'Medicamento veterinario de calidad certificada',
                'type' => $medicineTypes[array_rand($medicineTypes)],
                'active_ingredient' => 'Principio activo relevante',
                'quantity' => $quantity,
                'unit' => ['dose', 'ml', 'bottle', 'vial'][array_rand(['dose', 'ml', 'bottle', 'vial'])],
                'unit_price' => $unitPrice,
                'total_value' => $quantity * $unitPrice,
                'supplier' => $medicineSuppliers[array_rand($medicineSuppliers)],
                'batch_number' => 'LOT' . strtoupper(uniqid()),
                'purchase_date' => now()->subDays(rand(5, 90)),
                'expiration_date' => now()->addDays(rand(30, 365)),
                'status' => 'available',
                'notes' => 'Medicamento disponible',
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]);
        }

        $this->command->info('Inventarios (comida y medicinas) creados exitosamente.');
    }
}
