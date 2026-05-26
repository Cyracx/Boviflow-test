<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('set null')->nullable();


            $table->enum('action', [
                'create',
                'update',
                'delete',
                'restore',
                'export',
                'import',
                'status_change',
                'role_change',
                'permission_change',
            ]);


            $table->string('model_type');
            $table->unsignedBigInteger('model_id');


            $table->json('changes')->nullable();
            $table->string('description')->nullable();


            $table->string('ip_address')->nullable();
            $table->string('user_agent')->nullable();

            $table->timestamps();


            $table->index(['user_id', 'created_at']);
            $table->index(['model_type', 'model_id']);
            $table->index(['action', 'created_at']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
