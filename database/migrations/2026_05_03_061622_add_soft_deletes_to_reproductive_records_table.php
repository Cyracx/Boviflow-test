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
        Schema::table('reproductive_records', function (Blueprint $table) {
            if (!Schema::hasColumn('reproductive_records', 'deleted_by')) {
                $table->unsignedBigInteger('deleted_by')->nullable()->after('deleted_at');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reproductive_records', function (Blueprint $table) {
            if (Schema::hasColumn('reproductive_records', 'deleted_by')) {
                $table->dropColumn('deleted_by');
            }
        });
    }
};
