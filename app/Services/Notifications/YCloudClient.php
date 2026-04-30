<?php

namespace App\Services\Notifications;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class YCloudClient
{
    private string $apiKey;
    private string $baseUrl = 'https://api.ycloud.com/v1';
    private ?string $whatsappNumber;

    public function __construct()
    {
        $this->apiKey = config('services.ycloud.api_key');
        $this->whatsappNumber = config('services.ycloud.whatsapp_number');

        if (!$this->apiKey || !$this->whatsappNumber) {
            Log::warning('YCloud configuration missing');
        }
    }

    /**
     * Enviar mensaje por WhatsApp
     */
    public function sendWhatsAppMessage(string $phoneNumber, string $message): bool
    {
        if (!$this->isConfigured()) {
            Log::warning('YCloud not configured, skipping WhatsApp send');
            return false;
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json',
            ])->post("{$this->baseUrl}/whatsapp/messages", [
                'to' => $phoneNumber,
                'from' => $this->whatsappNumber,
                'text' => $message,
                'channelType' => 'whatsapp',
            ]);

            if ($response->successful()) {
                Log::info("WhatsApp message sent to {$phoneNumber}");
                return true;
            }

            Log::error('YCloud WhatsApp error: ' . $response->body());
            return false;
        } catch (\Exception $e) {
            Log::error('YCloud exception: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Enviar template message (más estructurado)
     */
    public function sendTemplateMessage(
        string $phoneNumber,
        string $templateName,
        array $parameters = []
    ): bool {
        if (!$this->isConfigured()) {
            return false;
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json',
            ])->post("{$this->baseUrl}/whatsapp/messages", [
                'to' => $phoneNumber,
                'from' => $this->whatsappNumber,
                'type' => 'template',
                'template' => [
                    'name' => $templateName,
                    'parameters' => $parameters,
                ],
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('YCloud template exception: ' . $e->getMessage());
            return false;
        }
    }

    public function isConfigured(): bool
    {
        return !empty($this->apiKey) && !empty($this->whatsappNumber);
    }
}
