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
        Schema::create('alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->nullable()->constrained();
            $table->foreignId('user_id')->constrained(); // Usuario que debe recibir la notificación
            $table->string('type'); // 'health_checkup', 'upcoming_birth', 'vaccination', etc
            $table->string('title');
            $table->text('description');
            $table->boolean('read')->default(false);
            $table->timestamp('scheduled_at')->nullable(); // Cuándo enviar la notificación
            $table->timestamp('sent_at')->nullable(); // Cuándo se envió
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('alerts');
    }
};
