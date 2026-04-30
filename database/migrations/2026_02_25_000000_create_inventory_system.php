<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * MIGRACIÓN: M25 (inventory system - ya estaba bien consolidada)
     * - food_inventory
     * - medicine_inventory
     * - inventory_movements
     */
    public function up(): void
    {
        Schema::create('food_inventory', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('type'); // hay, grano, ensilaje, etc.
            $table->decimal('quantity_kg', 10, 2);
            $table->decimal('unit_price', 10, 2);
            $table->decimal('total_value', 10, 2);
            $table->string('supplier')->nullable();
            $table->date('purchase_date');
            $table->date('expiration_date')->nullable();
            $table->enum('status', ['available', 'used', 'expired', 'discarded'])->default('available');
            $table->text('notes')->nullable();

            // Audit
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();

            $table->timestamps();

            // Foreign keys
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');

            // Indexes
            $table->index('status');
            $table->index('user_id');
            $table->index('expiration_date');
        });

        Schema::create('medicine_inventory', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('type'); // vaccine, antibiotic, vitamin, etc.
            $table->string('active_ingredient')->nullable();
            $table->decimal('quantity', 10, 2);
            $table->string('unit'); // ml, tablets, vials, etc.
            $table->decimal('unit_price', 10, 2);
            $table->decimal('total_value', 10, 2);
            $table->string('supplier')->nullable();
            $table->string('batch_number')->nullable();
            $table->date('purchase_date');
            $table->date('expiration_date')->nullable();
            $table->enum('status', ['available', 'used', 'expired', 'discarded'])->default('available');
            $table->text('notes')->nullable();
            $table->text('side_effects')->nullable();

            // Audit
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();

            $table->timestamps();

            // Foreign keys
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');

            // Indexes
            $table->index('status');
            $table->index('user_id');
            $table->index('type');
            $table->index('expiration_date');
        });

        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->enum('inventory_type', ['food', 'medicine']);
            $table->unsignedBigInteger('inventory_id');
            $table->enum('movement_type', ['in', 'out', 'adjustment', 'use', 'disposal']);
            $table->decimal('quantity_change', 10, 2);
            $table->decimal('quantity_before', 10, 2);
            $table->decimal('quantity_after', 10, 2);
            $table->string('reference')->nullable(); // ID de venta, uso, etc.
            $table->text('notes')->nullable();
            $table->date('movement_date');

            $table->timestamps();

            // Foreign keys
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');

            // Indexes
            $table->index('movement_date');
            $table->index('inventory_type');
            $table->index('user_id');
            $table->index('movement_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inventory_movements');
        Schema::dropIfExists('medicine_inventory');
        Schema::dropIfExists('food_inventory');
    }
};
