<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * CONSOLIDADA: M6 + M15 + M20 + M22 + M24 (animals)
     * - Creación base de animals
     * - Genealogía (father_id, mother_id)
     * - Referencia a corral (current_corral_id)
     * - Weaning age
     * - Campos de auditoría
     */
    public function up(): void
    {
        Schema::create('animals', function (Blueprint $table) {
            $table->id();
            $table->string('ear_number')->unique();
            $table->enum('sex', ['M', 'F']);
            $table->date('birth_date');
            $table->decimal('birth_weight', 8, 2)->nullable();
            $table->decimal('weaning_weight', 8, 2)->nullable();
            $table->decimal('one_year_weight', 8, 2)->nullable();
            $table->decimal('current_weight', 8, 2)->nullable();
            $table->date('current_weight_date')->nullable();
            $table->unsignedInteger('weaning_age_days')->nullable();

            // Reproductive dates
            $table->date('mating_date')->nullable();
            $table->date('insemination_date')->nullable();
            $table->date('calving_date')->nullable();

            // Status
            $table->enum('status', ['active', 'sold', 'deceased'])->default('active');

            // Genealogy
            $table->unsignedBigInteger('father_id')->nullable();
            $table->unsignedBigInteger('mother_id')->nullable();

            // Current location
            $table->unsignedBigInteger('current_corral_id')->nullable();

            // Audit fields
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->unsignedBigInteger('deleted_by')->nullable();
            $table->softDeletes();

            $table->timestamps();

            // Foreign keys
            $table->foreign('father_id')->references('id')->on('animals')->onDelete('set null');
            $table->foreign('mother_id')->references('id')->on('animals')->onDelete('set null');
            $table->foreign('current_corral_id')->references('id')->on('corrals')->onDelete('restrict');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('deleted_by')->references('id')->on('users')->onDelete('set null');

            // Indexes
            $table->index('status');
            $table->index('sex');
            $table->index('created_at');
            $table->index(['status', 'current_corral_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('animals');
    }
};
