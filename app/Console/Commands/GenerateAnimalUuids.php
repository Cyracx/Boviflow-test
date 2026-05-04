<?php

namespace App\Console\Commands;

use App\Models\Animal;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class GenerateAnimalUuids extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'animals:generate-uuids';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate UUIDs for animals that do not have one';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $animalsWithoutUuid = Animal::whereNull('uuid')->get();

        if ($animalsWithoutUuid->isEmpty()) {
            $this->info('✅ All animals already have UUIDs');
            return Command::SUCCESS;
        }

        $this->info("🔄 Generating UUIDs for {$animalsWithoutUuid->count()} animals...");

        foreach ($animalsWithoutUuid as $animal) {
            $animal->uuid = Str::uuid();
            $animal->save();
            $this->line("  ✓ Animal {$animal->ear_number} (ID: {$animal->id}) - UUID: {$animal->uuid}");
        }

        $this->info("✅ Successfully generated {$animalsWithoutUuid->count()} UUIDs");
        return Command::SUCCESS;
    }
}
