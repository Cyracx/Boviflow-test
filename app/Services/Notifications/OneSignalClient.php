<?php

namespace App\Services\Notifications;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OneSignalClient
{
    private string $apiKey;
    private string $appId;
    private string $baseUrl = 'https://onesignal.com/api/v1';

    public function __construct()
    {
        $this->apiKey = config('services.onesignal.api_key');
        $this->appId = config('services.onesignal.app_id');

        if (!$this->apiKey || !$this->appId) {
            Log::warning('OneSignal configuration missing');
        }
    }

    /**
     * Enviar notificación push a todos los usuarios
     */
    public function sendBroadcast(
        string $title,
        string $message,
        array $data = [],
        ?string $icon = null,
        ?string $bigImage = null
    ): bool {
        if (!$this->isConfigured()) {
            Log::warning('OneSignal not configured, skipping push');
            return false;
        }

        try {
            $payload = [
                'app_id' => $this->appId,
                'headings' => ['en' => $title, 'es' => $title],
                'contents' => ['en' => $message, 'es' => $message],
                'included_segments' => ['All'],
                'data' => $data,
                'ttl' => 86400, // 24 horas
            ];

            if ($icon) {
                $payload['big_picture'] = $icon;
                $payload['large_icon'] = $icon;
            }

            if ($bigImage) {
                $payload['big_picture'] = $bigImage;
            }

            $response = Http::withHeaders([
                'Authorization' => 'Basic ' . $this->apiKey,
                'Content-Type' => 'application/json; charset=utf-8',
            ])->post("{$this->baseUrl}/notifications", $payload);

            if ($response->successful()) {
                Log::info("OneSignal broadcast sent: {$title}");
                return true;
            }

            Log::error('OneSignal error: ' . $response->body());
            return false;
        } catch (\Exception $e) {
            Log::error('OneSignal exception: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Enviar notificación a usuario específico
     */
    public function sendToUser(
        int $userId,
        string $title,
        string $message,
        array $data = []
    ): bool {
        if (!$this->isConfigured()) {
            return false;
        }

        try {
            // En OneSignal, se usa external_user_ids para dirigirse a usuarios específicos
            // Asume que configuraste los usuarios con su ID de Laravel como external_id
            $payload = [
                'app_id' => $this->appId,
                'include_external_user_ids' => [(string)$userId],
                'headings' => ['en' => $title, 'es' => $title],
                'contents' => ['en' => $message, 'es' => $message],
                'data' => $data,
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Basic ' . $this->apiKey,
                'Content-Type' => 'application/json; charset=utf-8',
            ])->post("{$this->baseUrl}/notifications", $payload);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('OneSignal user notification exception: ' . $e->getMessage());
            return false;
        }
    }

    public function isConfigured(): bool
    {
        return !empty($this->apiKey) && !empty($this->appId);
    }
}
