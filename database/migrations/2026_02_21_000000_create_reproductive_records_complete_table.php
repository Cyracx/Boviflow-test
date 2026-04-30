<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * CONSOLIDADA: M14 + M17 + M24 (reproductive_records)
     * - Creación base
     * - Todos los indexes
     * - Campos de auditoría
     */
    public function up(): void
    {
        Schema::create('reproductive_records', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('animal_id');
            $table->date('mating_date')->nullable();
            $table->date('insemination_date')->nullable();
            $table->date('calving_date')->nullable();
            $table->enum('status', ['mated', 'inseminated', 'pregnant', 'calved', 'no_record'])->default('no_record');
            $table->text('notes')->nullable();

            // Audit fields
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->unsignedBigInteger('deleted_by')->nullable();
            $table->softDeletes();

            $table->timestamps();

            // Foreign keys
            $table->foreign('animal_id')->references('id')->on('animals')->onDelete('cascade');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('deleted_by')->references('id')->on('users')->onDelete('set null');

            // Indexes
            $table->index('animal_id');
            $table->index('calving_date');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reproductive_records');
    }
};
