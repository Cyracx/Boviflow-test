<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Marcar el primer usuario (ID 1) como protegido
        DB::table('users')
            ->where('id', 1)
            ->update(['protected_from_deletion' => true]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remover la protección al revertir
        DB::table('users')
            ->where('id', 1)
            ->update(['protected_from_deletion' => false]);
    }
};
