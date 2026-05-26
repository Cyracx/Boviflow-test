<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{


    public function up(): void
    {
        Schema::create('farms', function (Blueprint $table) {
            $table->id();
            $table->string('name')->index();
            $table->text('description')->nullable();
            $table->unsignedBigInteger('owner_id');
            $table->enum('status', ['active', 'inactive', 'trial', 'suspended'])->default('active');
            $table->string('subscription_plan')->default('basic');
            $table->date('subscription_expires_at')->nullable();


            $table->string('phone')->nullable();
            $table->string('location')->nullable();
            $table->string('email')->nullable();


            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->softDeletes();

            $table->timestamps();


            $table->foreign('owner_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');


            $table->index('status');
            $table->index('owner_id');
            $table->index(['status', 'owner_id']);
        });
    }



    public function down(): void
    {
        Schema::dropIfExists('farms');
    }
};
