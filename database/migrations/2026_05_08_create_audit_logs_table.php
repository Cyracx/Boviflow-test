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

            // Qué acción se realizó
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

            // Qué modelo se afectó
            $table->string('model_type');      // p.ej. "Farm", "User", "Animal"
            $table->unsignedBigInteger('model_id');

            // Detalles
            $table->json('changes')->nullable();  // old => new values
            $table->string('description')->nullable();

            // Información del request
            $table->string('ip_address')->nullable();
            $table->string('user_agent')->nullable();

            $table->timestamps();

            // Índices para queries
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
