<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{


    public function up(): void
    {
        Schema::table('animals', function (Blueprint $table) {

            $table->string('breed')->nullable()->after('sex')->comment('Breed or genetic cross (e.g., Angus, Brahman cross)');


            $table->enum('purpose', ['meat', 'dairy', 'dual_purpose'])->default('meat')->after('breed')->comment('Animal purpose: meat, dairy, or dual purpose');


            $table->text('reason_for_removal')->nullable()->after('status')->comment('Reason for removal: death by disease, sale, slaughter, etc.');


            $table->unsignedInteger('cached_health_score')->default(0)->after('current_weight_date')->comment('Cached health score (0-100) to avoid N+1 queries');


            $table->decimal('cached_total_cost', 12, 2)->default(0)->after('cached_health_score')->comment('Cached total cost (feed + health) to avoid N+1 queries');


            $table->timestamp('cached_at')->nullable()->after('cached_total_cost')->comment('Last time cache was updated');
        });
    }



    public function down(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->dropColumn(['breed', 'purpose', 'reason_for_removal', 'cached_health_score', 'cached_total_cost', 'cached_at']);
        });
    }
};
