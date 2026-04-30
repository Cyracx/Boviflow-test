<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Create animal_pen_movements table
     */
    public function up(): void
    {
        Schema::create('animal_pen_movements', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('animal_id');
            $table->unsignedBigInteger('corral_id');
            $table->dateTime('entry_date')->nullable();
            $table->dateTime('exit_date')->nullable();
            $table->integer('duration_days')->nullable();
            $table->enum('reason', ['birth', 'transfer', 'breeding', 'treatment', 'weaning', 'Crianza', 'Ingreso inicial', 'Rotación de pastoreo', 'Recuperación', 'other'])->default('transfer');
            $table->enum('status', ['active', 'sold', 'deceased', 'available'])->default('active');
            $table->text('notes')->nullable();

            // Audit fields
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();

            $table->timestamps();

            // Foreign keys
            $table->foreign('animal_id')->references('id')->on('animals')->onDelete('cascade');
            $table->foreign('corral_id')->references('id')->on('corrals')->onDelete('restrict');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');

            // Indexes
            $table->index('animal_id');
            $table->index('corral_id');
            $table->index(['animal_id', 'exit_date']);
            $table->index('entry_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('animal_pen_movements');
    }
};
