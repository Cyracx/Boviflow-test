<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{


    public function up(): void
    {
        Schema::create('farm_user', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('farm_id');
            $table->unsignedBigInteger('user_id');
            $table->enum('role', ['owner', 'manager', 'veterinarian', 'worker'])->default('worker');
            $table->timestamp('invited_at')->nullable();
            $table->timestamp('accepted_at')->nullable();

            $table->timestamps();


            $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');


            $table->unique(['farm_id', 'user_id']);


            $table->index('farm_id');
            $table->index('user_id');
            $table->index('role');
        });
    }



    public function down(): void
    {
        Schema::dropIfExists('farm_user');
    }
};
