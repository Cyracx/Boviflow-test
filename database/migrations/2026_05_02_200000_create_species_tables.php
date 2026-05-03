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
        // Tabla de especies
        Schema::create('species', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique(); // 'bovine', 'ovine', 'caprine', etc.
            $table->string('display_name'); // 'Bovino', 'Oveja', 'Cabra'
            $table->text('description')->nullable();
            $table->boolean('active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->index('active');
            $table->index('sort_order');
        });

        // Tabla de parámetros por especie
        Schema::create('species_parameters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('species_id')->constrained('species')->cascadeOnDelete();

            // Pesos (kg)
            $table->decimal('birth_weight_min', 8, 2);
            $table->decimal('birth_weight_max', 8, 2);
            $table->decimal('weaning_weight_min', 8, 2)->nullable();
            $table->decimal('weaning_weight_max', 8, 2)->nullable();
            $table->decimal('one_year_weight_min', 8, 2)->nullable();
            $table->decimal('one_year_weight_max', 8, 2)->nullable();

            // Edades (días)
            $table->unsignedInteger('weaning_age_min');
            $table->unsignedInteger('weaning_age_max');

            // Reproducción (días)
            $table->unsignedInteger('gestation_days_min');
            $table->unsignedInteger('gestation_days_avg');
            $table->unsignedInteger('gestation_days_max');
            $table->unsignedInteger('sexual_maturity_days_min');
            $table->unsignedInteger('sexual_maturity_days_max');

            // Ganancia de peso esperada (kg/día)
            $table->decimal('daily_weight_gain_min', 8, 3);
            $table->decimal('daily_weight_gain_max', 8, 3);

            // Capacidades
            $table->boolean('supports_milking')->default(false);
            $table->boolean('supports_wool')->default(false);
            $table->boolean('supports_reproduction')->default(true);

            // Metadata
            $table->json('custom_fields')->nullable(); // Para campos específicos futuros
            $table->timestamps();

            $table->unique('species_id');
            $table->index('supports_milking');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('species_parameters');
        Schema::dropIfExists('species');
    }
};
