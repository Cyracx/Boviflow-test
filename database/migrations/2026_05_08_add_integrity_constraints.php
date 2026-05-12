<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Desactivar transacción automática para PostgreSQL (Supabase/pgBouncer)
     * En PG, un statement fallido envenena toda la transacción
     */
    public $withinTransaction = false;

    public function up(): void
    {
        // Soft deletes con IF NOT EXISTS nativo de PostgreSQL
        DB::statement('ALTER TABLE farms ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP(0) WITHOUT TIME ZONE NULL');

        // Índice único owner_id + name
        DB::statement("
            DO \$\$ BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_indexes WHERE indexname = 'unique_owner_farm_name'
                ) THEN
                    ALTER TABLE farms ADD CONSTRAINT unique_owner_farm_name UNIQUE (owner_id, name);
                END IF;
            END \$\$
        ");

        // Índices de farms
        DB::statement("CREATE INDEX IF NOT EXISTS farms_status_index ON farms(status)");
        DB::statement("CREATE INDEX IF NOT EXISTS farms_owner_id_index ON farms(owner_id)");
        DB::statement("CREATE INDEX IF NOT EXISTS farms_created_at_index ON farms(created_at)");

        if (Schema::hasColumn('farms', 'subscription_expires_at')) {
            DB::statement("CREATE INDEX IF NOT EXISTS farms_subscription_expires_at_index ON farms(subscription_expires_at)");
        }

        // Índices de farm_user
        DB::statement("CREATE INDEX IF NOT EXISTS farm_user_user_id_farm_id_index ON farm_user(user_id, farm_id)");
        DB::statement("CREATE INDEX IF NOT EXISTS farm_user_farm_id_user_id_index ON farm_user(farm_id, user_id)");
    }

    public function down(): void
    {
        Schema::table('farms', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        DB::statement("
            DO \$\$ BEGIN
                IF EXISTS (
                    SELECT 1 FROM pg_indexes WHERE indexname = 'unique_owner_farm_name'
                ) THEN
                    ALTER TABLE farms DROP CONSTRAINT unique_owner_farm_name;
                END IF;
            END \$\$
        ");

        DB::statement("DROP INDEX IF EXISTS farms_status_index");
        DB::statement("DROP INDEX IF EXISTS farms_owner_id_index");
        DB::statement("DROP INDEX IF EXISTS farms_created_at_index");
        DB::statement("DROP INDEX IF EXISTS farms_subscription_expires_at_index");
        DB::statement("DROP INDEX IF EXISTS farm_user_user_id_farm_id_index");
        DB::statement("DROP INDEX IF EXISTS farm_user_farm_id_user_id_index");
    }
};
