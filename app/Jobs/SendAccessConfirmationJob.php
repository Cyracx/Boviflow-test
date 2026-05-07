<?php

namespace App\Jobs;

use App\Mail\AccessConfirmationMail;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class SendAccessConfirmationJob
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public string $email;
    public string $userName;
    public string $token;

    /**
     * Create a new job instance.
     */
    public function __construct(string $email, string $userName = 'Usuario', string $token = '')
    {
        $this->email = $email;
        $this->userName = $userName;
        $this->token = $token;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        Log::info('SendAccessConfirmationJob: Iniciando envío para email: ' . $this->email);

        $user = User::where('email', $this->email)->first();

        if (!$user) {
            Log::warning('SendAccessConfirmationJob: Usuario no encontrado: ' . $this->email);
            return;
        }

        $confirmationLink = url('/confirm-access/' . $this->token);

        try {
            Mail::to($this->email)
                ->send(new AccessConfirmationMail($this->userName, $this->email, $confirmationLink));

            Log::info('SendAccessConfirmationJob: Email enviado exitosamente a ' . $this->email);
        } catch (\Exception $e) {
            Log::error('SendAccessConfirmationJob: Error al enviar email a ' . $this->email . ': ' . $e->getMessage());
            // No relanzamos la excepción para que el flujo continúe aunque falle el correo
        }
    }
}
