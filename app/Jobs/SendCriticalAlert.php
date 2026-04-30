<?php

namespace App\Jobs;

use App\Models\Animal;
use App\Enums\AlertLevel;
use App\Services\AlertService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SendCriticalAlert implements ShouldQueue
{
    use Queueable;

    public function __construct(
        private Animal $animal,
        private string $title,
        private string $message,
        private string $type = 'general'
    ) {}

    public function handle(AlertService $alertService): void
    {
        $alertService->dispatch(
            $this->animal,
            AlertLevel::CRITICAL,
            $this->title,
            $this->message,
            $this->type
        );
    }
}
