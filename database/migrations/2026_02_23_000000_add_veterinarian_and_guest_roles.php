<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * CONSOLIDADA: M23 (role enum update)
     * - Actualiza el enum de roles para incluir veterinarian y guest
     * - Se hace después de agregar todas las columnas a users
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Change the role enum to include veterinarian and guest
            $table->string('role')->change();
        });

        // Update the enum constraint (se ejecuta vía DB query para SQLite/MySQL compatibility)
        DB::statement("ALTER TABLE users MODIFY role ENUM('admin', 'user', 'veterinarian', 'guest') DEFAULT 'user'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE users MODIFY role ENUM('admin', 'user') DEFAULT 'user'");
    }
};
