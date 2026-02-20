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
        $table->date('birth_date');
        $table->decimal('birth_weight', 8, 2);
        $table->decimal('weaning_weight', 8, 2)->nullable();
        $table->decimal('one_year_weight', 8, 2)->nullable();
        $table->decimal('current_weight', 8, 2)->nullable();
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
