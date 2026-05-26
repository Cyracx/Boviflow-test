<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{


    public function up(): void
    {

        if (Schema::hasTable('inventory_movements')) {
            Schema::table('inventory_movements', function (Blueprint $table) {




                $table->unsignedBigInteger('food_inventory_id')->nullable()->after('inventory_id');
                $table->foreign('food_inventory_id')
                    ->references('id')
                    ->on('food_inventory')
                    ->onDelete('cascade');
            });

            Schema::table('inventory_movements', function (Blueprint $table) {

                $table->unsignedBigInteger('medicine_inventory_id')->nullable()->after('food_inventory_id');
                $table->foreign('medicine_inventory_id')
                    ->references('id')
                    ->on('medicine_inventory')
                    ->onDelete('cascade');
            });
        }
    }



    public function down(): void
    {
        if (Schema::hasTable('inventory_movements')) {
            Schema::table('inventory_movements', function (Blueprint $table) {

                if (\DB::getSchemaBuilder()->getConnection()->getDriverName() === 'pgsql') {
                    $table->dropForeignKey(['food_inventory_id']);
                    $table->dropForeignKey(['medicine_inventory_id']);
                } else {
                    $table->dropForeignKey('inventory_movements_food_inventory_id_foreign');
                    $table->dropForeignKey('inventory_movements_medicine_inventory_id_foreign');
                }


                $table->dropColumn(['food_inventory_id', 'medicine_inventory_id']);
            });
        }
    }
};
