<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Agrega campo para registrar la fecha de entrada del animal a la granja
     * (importante para animales comprados que no nacieron en la granja)
     */
    public function up(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->date('entry_date')->nullable()->after('birth_date')->comment('Date when animal entered the farm (for purchased animals)');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->dropColumn('entry_date');
        });
    }
};
