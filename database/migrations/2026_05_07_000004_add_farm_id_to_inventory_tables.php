<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{


    public function up(): void
    {

        if (Schema::hasTable('food_inventory')) {
            Schema::table('food_inventory', function (Blueprint $table) {
                $table->unsignedBigInteger('farm_id')->after('id')->nullable();
                $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
                $table->index('farm_id');
            });
        }


        if (Schema::hasTable('medicine_inventory')) {
            Schema::table('medicine_inventory', function (Blueprint $table) {
                $table->unsignedBigInteger('farm_id')->after('id')->nullable();
                $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
                $table->index('farm_id');
            });
        }


        if (Schema::hasTable('inventory_movements')) {
            Schema::table('inventory_movements', function (Blueprint $table) {
                $table->unsignedBigInteger('farm_id')->after('id')->nullable();
                $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
                $table->index('farm_id');
            });
        }
    }



    public function down(): void
    {
        $tables = ['food_inventory', 'medicine_inventory', 'inventory_movements'];

        foreach ($tables as $table) {
            if (Schema::hasTable($table)) {
                Schema::table($table, function (Blueprint $table) {
                    $table->dropForeignKeyIfExists(['farm_id']);
                    $table->dropIndexIfExists(["{$table}_farm_id_index"]);
                    $table->dropColumn('farm_id');
                });
            }
        }
    }
};
