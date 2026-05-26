<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{


    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {

            $table->string('last_name')->nullable()->after('name');


            $table->string('role')->default('user')->after('email');
            $table->string('status')->default('offline')->after('password');
            $table->timestamp('last_activity_at')->nullable()->after('status');
            $table->string('current_ip')->nullable()->after('last_activity_at');


            $table->string('locale')->default('es')->after('email_verified_at');


            $table->text('two_factor_secret')->nullable()->after('password');
            $table->text('two_factor_recovery_codes')->nullable()->after('two_factor_secret');
            $table->timestamp('two_factor_confirmed_at')->nullable()->after('two_factor_recovery_codes');


            $table->string('access_token')->nullable()->after('email');
            $table->boolean('can_access')->default(false)->after('access_token');


            $table->boolean('protected_from_deletion')->default(false)->after('can_access');
        });
    }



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
