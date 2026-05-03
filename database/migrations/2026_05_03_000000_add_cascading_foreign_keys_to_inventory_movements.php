<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * MIGRACIÓN: M503 (Agregar FK en cascada para inventory_movements)
     * - Permite eliminar registros de food_inventory y medicine_inventory
     * - sin causar errores de integridad referencial
     */
    public function up(): void
    {
        // Primero, eliminar la columna si existe sin FK
        if (Schema::hasTable('inventory_movements')) {
            Schema::table('inventory_movements', function (Blueprint $table) {
                // Cambiar el tipo de restricción a RESTRICT primero (si no existe FK)
                // Luego añadir las claves foráneas correctas

                // Crear nueva columna para food_inventory con FK en cascada
                $table->unsignedBigInteger('food_inventory_id')->nullable()->after('inventory_id');
                $table->foreign('food_inventory_id')
                    ->references('id')
                    ->on('food_inventory')
                    ->onDelete('cascade');
            });

            Schema::table('inventory_movements', function (Blueprint $table) {
                // Crear nueva columna para medicine_inventory con FK en cascada
                $table->unsignedBigInteger('medicine_inventory_id')->nullable()->after('food_inventory_id');
                $table->foreign('medicine_inventory_id')
                    ->references('id')
                    ->on('medicine_inventory')
                    ->onDelete('cascade');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('inventory_movements')) {
            Schema::table('inventory_movements', function (Blueprint $table) {
                // Eliminar las claves foráneas
                if (\DB::getSchemaBuilder()->getConnection()->getDriverName() === 'pgsql') {
                    $table->dropForeignKey(['food_inventory_id']);
                    $table->dropForeignKey(['medicine_inventory_id']);
                } else {
                    $table->dropForeignKey('inventory_movements_food_inventory_id_foreign');
                    $table->dropForeignKey('inventory_movements_medicine_inventory_id_foreign');
                }

                // Eliminar las columnas
                $table->dropColumn(['food_inventory_id', 'medicine_inventory_id']);
            });
        }
    }
};
