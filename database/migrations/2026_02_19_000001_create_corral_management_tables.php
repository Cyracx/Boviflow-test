<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{


    public function up(): void
    {
        Schema::create('corrals', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->text('location')->nullable();
            $table->text('description')->nullable();
            $table->integer('capacity');
            $table->enum('type', ['breeding', 'grazing', 'quarantine', 'hospital', 'weaning', 'fattening', 'other'])->default('grazing');
            $table->boolean('is_active')->default(true);


            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();

            $table->timestamps();


            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');


            $table->index('type');
            $table->index('is_active');
        });
    }



    public function down(): void
    {
        Schema::dropIfExists('corrals');
    }
};
