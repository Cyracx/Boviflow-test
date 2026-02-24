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
        Schema::table('users', function (Blueprint $table) {
            // Agregar campo para el estado online/offline
            $table->string('status')->default('offline')->after('role'); // online, offline, away
            
            // Agregar timestamp para última actividad
            $table->timestamp('last_activity_at')->nullable()->after('status');
            
            // Agregar campo para guardar la IP actual
            $table->string('current_ip')->nullable()->after('last_activity_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['status', 'last_activity_at', 'current_ip']);
        });
    }
};
