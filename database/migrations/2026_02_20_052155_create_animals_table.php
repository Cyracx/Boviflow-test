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
        Schema::create('animals', function (Blueprint $table) {
            $table->id();
            $table->string('ear_number')->unique();
            $table->enum('sex', ['M', 'F'])->comment('M = Macho, F = Hembra'); // Nuevo
            $table->date('birth_date');

            // Pesajes
            $table->decimal('birth_weight', 8, 2);
            $table->decimal('weaning_weight', 8, 2)->nullable();
            $table->decimal('one_year_weight', 8, 2)->nullable();
            $table->decimal('current_weight', 8, 2)->nullable();
            $table->date('current_weight_date')->nullable()->comment('Fecha del último pesaje'); // Nuevo

            // Control Reproductivo
            $table->date('mating_date')->nullable()->comment('Date of natural mating');
            $table->date('insemination_date')->nullable()->comment('Date of artificial insemination');
            $table->date('calving_date')->nullable()->comment('Date of calving');

            $table->enum('status', ['active', 'sold', 'deceased'])->default('active');
            $table->timestamps();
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
