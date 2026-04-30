<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * CONSOLIDADA: M7 + M17 + M21 + M24 (health_records)
     * - Creación base de health_records
     * - Campos de síntomas, diagnóstico, plan de tratamiento
     * - Campos de auditoría
     * - Todos los indexes de rendimiento
     */
    public function up(): void
    {
        Schema::create('health_records', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('animal_id');
            $table->date('record_date');
            $table->enum('type', ['vaccine', 'dewormer', 'vitamin', 'treatment']);
            $table->string('medication_name');
            $table->date('next_dose_date')->nullable();
            $table->decimal('cost', 8, 2)->default(0);
            $table->text('notes')->nullable();

            // Enhanced fields
            $table->unsignedBigInteger('attended_by_user_id')->nullable();
            $table->json('symptoms')->nullable();
            $table->string('diagnosis')->nullable();
            $table->text('treatment_plan')->nullable();
            $table->unsignedInteger('severity')->default(1); // 1-5 scale

            // Audit fields
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->unsignedBigInteger('deleted_by')->nullable();
            $table->softDeletes();

            $table->timestamps();

            // Foreign keys
            $table->foreign('animal_id')->references('id')->on('animals')->onDelete('cascade');
            $table->foreign('attended_by_user_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('deleted_by')->references('id')->on('users')->onDelete('set null');

            // Performance indexes
            $table->index('record_date');
            $table->index('animal_id');
            $table->index(['animal_id', 'record_date']);
            $table->index('type');
            $table->index('severity');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('health_records');
    }
};
