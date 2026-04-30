<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * CONSOLIDADA: M1 (base) + M4 (2FA) + M5 (role) + M9 (status) + M11 (locale) + M12 (protected) + M26 (tokens) + M27 (last_name)
     * - Todas las columnas de users en una sola migración
     * - Nota: M23 (role enum update) se mantiene separado para actualizar rol después
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Add all missing columns from consolidated migrations
            $table->string('last_name')->nullable()->after('name');

            // Role and status (from M5, M9)
            $table->enum('role', ['admin', 'user'])->default('user')->after('email');
            $table->string('status')->default('offline')->after('password');
            $table->timestamp('last_activity_at')->nullable()->after('status');
            $table->string('current_ip')->nullable()->after('last_activity_at');

            // Internationalization (from M11)
            $table->string('locale')->default('en')->after('email_verified_at');

            // Two-factor authentication (from M4)
            $table->text('two_factor_secret')->nullable()->after('password');
            $table->text('two_factor_recovery_codes')->nullable()->after('two_factor_secret');
            $table->timestamp('two_factor_confirmed_at')->nullable()->after('two_factor_recovery_codes');

            // Verification and access control (from M26)
            $table->string('access_token')->nullable()->after('email');
            $table->boolean('can_access')->default(false)->after('access_token');

            // Protection (from M12)
            $table->boolean('protected_from_deletion')->default(false)->after('can_access');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'last_name',
                'role',
                'status',
                'last_activity_at',
                'current_ip',
                'locale',
                'two_factor_secret',
                'two_factor_recovery_codes',
                'two_factor_confirmed_at',
                'access_token',
                'can_access',
                'protected_from_deletion',
            ]);
        });
    }
};
