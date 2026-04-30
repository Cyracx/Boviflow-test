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
        Schema::create('milk_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained('animals')->cascadeOnDelete();
            $table->date('record_date');
            $table->decimal('quantity_liters', 8, 2)->comment('Daily milk production in liters');
            $table->decimal('protein_percentage', 5, 2)->nullable()->comment('Protein percentage (%)');
            $table->decimal('fat_percentage', 5, 2)->nullable()->comment('Fat percentage (%)');
            $table->decimal('lactose_percentage', 5, 2)->nullable()->comment('Lactose percentage (%)');
            $table->unsignedInteger('lactation_day')->nullable()->comment('Day of current lactation cycle');
            $table->unsignedInteger('lactation_cycle')->default(1)->comment('Lactation cycle number');
            $table->decimal('quality_score', 5, 2)->nullable()->comment('Quality score (0-100) based on composition');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index(['animal_id', 'record_date']);
            $table->index(['animal_id', 'lactation_cycle']);
            $table->index('record_date');
        });

        // Milk production aggregate table for performance
        Schema::create('milk_lactation_summaries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained('animals')->cascadeOnDelete();
            $table->unsignedInteger('lactation_cycle')->comment('Lactation cycle number');
            $table->date('start_date')->comment('First milking of cycle');
            $table->date('end_date')->nullable()->comment('Last milking of cycle (null if active)');
            $table->unsignedInteger('total_days')->comment('Total days of lactation');
            $table->decimal('total_liters', 12, 2)->comment('Total milk produced in cycle');
            $table->decimal('avg_daily_production', 8, 2)->comment('Average daily production');
            $table->decimal('avg_protein', 5, 2)->nullable()->comment('Average protein %');
            $table->decimal('avg_fat', 5, 2)->nullable()->comment('Average fat %');
            $table->decimal('avg_lactose', 5, 2)->nullable()->comment('Average lactose %');
            $table->decimal('avg_quality_score', 5, 2)->nullable()->comment('Average quality score');
            $table->timestamps();

            // Indexes
            $table->unique(['animal_id', 'lactation_cycle']);
            $table->index(['animal_id', 'start_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('milk_lactation_summaries');
        Schema::dropIfExists('milk_records');
    }
};
