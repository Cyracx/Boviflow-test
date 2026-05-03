<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            // Agregar species_id como foránea antes del email
            $table->foreignId('species_id')
                ->nullable()
                ->constrained('species')
                ->restrictOnDelete()
                ->after('id');

            // Agregar campo purpose si no existe
            if (!Schema::hasColumn('animals', 'purpose')) {
                $table->string('purpose')->nullable()->after('reason_for_removal');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->dropForeignKeyIfExists(['species_id']);
            $table->dropColumn('species_id');
        });
    }
};
