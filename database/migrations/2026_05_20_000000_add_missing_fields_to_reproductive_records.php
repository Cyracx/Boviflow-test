<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Add missing reproductive tracking fields for detailed lactation and breeding cycles
     */
    public function up(): void
    {
        Schema::table('reproductive_records', function (Blueprint $table) {
            $table->integer('number_of_offspring')->nullable()->after('calving_date');
            $table->string('offspring_sex_distribution')->nullable()->after('number_of_offspring');
            $table->integer('gestation_days')->nullable()->after('offspring_sex_distribution');
            $table->integer('days_between_calvings')->nullable()->after('gestation_days');
            $table->string('breed_outcome')->nullable()->after('days_between_calvings');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reproductive_records', function (Blueprint $table) {
            $table->dropColumn(['number_of_offspring', 'offspring_sex_distribution', 'gestation_days', 'days_between_calvings', 'breed_outcome']);
        });
    }
};
