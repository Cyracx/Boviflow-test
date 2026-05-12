<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Add farm_id to core tables: corrals, animals, feed_records, health_records, milk_records, reproductive_records, animal_pen_movements
     */
    public function up(): void
    {
        // corrals table
        Schema::table('corrals', function (Blueprint $table) {
            $table->unsignedBigInteger('farm_id')->after('id')->nullable();
            $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
            $table->index('farm_id');
            $table->dropUnique(['name']);
            $table->unique(['farm_id', 'name']);
        });

        // animals table
        Schema::table('animals', function (Blueprint $table) {
            $table->unsignedBigInteger('farm_id')->after('id')->nullable();
            $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
            $table->index('farm_id');
            $table->dropUnique(['ear_number']);
            $table->unique(['farm_id', 'ear_number']);
        });

        // feed_records table
        if (Schema::hasTable('feed_records')) {
            Schema::table('feed_records', function (Blueprint $table) {
                $table->unsignedBigInteger('farm_id')->after('id')->nullable();
                $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
                $table->index('farm_id');
            });
        }

        // health_records table
        if (Schema::hasTable('health_records')) {
            Schema::table('health_records', function (Blueprint $table) {
                $table->unsignedBigInteger('farm_id')->after('id')->nullable();
                $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
                $table->index('farm_id');
            });
        }

        // milk_records table
        if (Schema::hasTable('milk_records')) {
            Schema::table('milk_records', function (Blueprint $table) {
                $table->unsignedBigInteger('farm_id')->after('id')->nullable();
                $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
                $table->index('farm_id');
            });
        }

        // reproductive_records table
        if (Schema::hasTable('reproductive_records')) {
            Schema::table('reproductive_records', function (Blueprint $table) {
                $table->unsignedBigInteger('farm_id')->after('id')->nullable();
                $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
                $table->index('farm_id');
            });
        }

        // animal_pen_movements table
        if (Schema::hasTable('animal_pen_movements')) {
            Schema::table('animal_pen_movements', function (Blueprint $table) {
                $table->unsignedBigInteger('farm_id')->after('id')->nullable();
                $table->foreign('farm_id')->references('id')->on('farms')->onDelete('cascade');
                $table->index('farm_id');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $tables = ['corrals', 'animals', 'feed_records', 'health_records', 'milk_records', 'reproductive_records', 'animal_pen_movements'];

        foreach ($tables as $table) {
            if (Schema::hasTable($table)) {
                Schema::table($table, function (Blueprint $table) {
                    $table->dropForeignKeyIfExists(['farm_id']);
                    $table->dropIndexIfExists(["{$table}_farm_id_index"]);
                    $table->dropColumn('farm_id');
                });
            }
        }

        // Restore unique constraints
        Schema::table('corrals', function (Blueprint $table) {
            $table->unique('name');
        });

        Schema::table('animals', function (Blueprint $table) {
            $table->unique('ear_number');
        });
    }
};
