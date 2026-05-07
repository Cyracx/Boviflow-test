<?php

namespace App\Jobs;

use App\Mail\VerificationCodeMail;
use App\Models\VerificationCode;
use Illuminate\Bus\Queueable;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class SendVerificationCodeJob
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public string $email;
    public string $userName;

    /**
     * Create a new job instance.
     */
    public function __construct(string $email, string $userName = 'Usuario')
    {
        $this->email = $email;
        $this->userName = $userName;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        Log::info('SendVerificationCodeJob: Iniciando envío para email: ' . $this->email);

        // Obtener el código de verificación más reciente para este email
        $verificationCode = VerificationCode::where('email', $this->email)
            ->where('verified', false)
            ->latest()
            ->first();

        if (!$verificationCode) {
            Log::warning('SendVerificationCodeJob: No se encontró código de verificación para: ' . $this->email);
            return;
        }

        Log::info('SendVerificationCodeJob: Código encontrado: ' . $verificationCode->code . ' para ' . $this->email);

        try {
            Mail::to($this->email)
                ->send(new VerificationCodeMail($verificationCode, $this->userName));

            Log::info('SendVerificationCodeJob: Email enviado exitosamente a ' . $this->email);
        } catch (\Exception $e) {
            Log::error('SendVerificationCodeJob: Error al enviar email a ' . $this->email . ': ' . $e->getMessage());
            // No relanzamos la excepción para que el usuario se cree aunque falle el correo
        }
    }
}
