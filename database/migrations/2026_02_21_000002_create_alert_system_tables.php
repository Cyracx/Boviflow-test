<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{


    public function up(): void
    {
        Schema::create('alerts', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('animal_id')->nullable();
            $table->unsignedBigInteger('user_id');
            $table->string('type');
            $table->text('title');
            $table->text('description');
            $table->boolean('read')->default(false);
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('sent_at')->nullable();

            $table->timestamps();


            $table->foreign('animal_id')->references('id')->on('animals')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');


            $table->index('user_id');
            $table->index('read');
        });

        Schema::create('alert_notifications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('animal_id');
            $table->unsignedBigInteger('user_id');
            $table->enum('level', ['critical', 'high', 'medium', 'low'])->default('medium');
            $table->text('title');
            $table->text('message');
            $table->string('type')->default('general');
            $table->timestamp('whatsapp_sent_at')->nullable();
            $table->timestamp('push_sent_at')->nullable();
            $table->timestamp('read_at')->nullable();

            $table->timestamps();


            $table->foreign('animal_id')->references('id')->on('animals')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');


            $table->index('user_id');
            $table->index('level');
            $table->index('read_at');
            $table->index(['animal_id', 'user_id']);
            $table->index(['level', 'created_at']);
            $table->index('created_at');
        });
    }



    public function down(): void
    {
        Schema::dropIfExists('alert_notifications');
        Schema::dropIfExists('alerts');
    }
};
