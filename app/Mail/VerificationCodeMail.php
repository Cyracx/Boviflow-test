<?php

namespace App\Mail;

use App\Models\VerificationCode;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class VerificationCodeMail extends Mailable
{
    use Queueable, SerializesModels;



    public function __construct(
        public VerificationCode $verificationCode,
        public string $userName = 'Usuario'
    ) {}



    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Código de Verificación - Boviflow',
        );
    }



    public function content(): Content
    {
        return new Content(
            view: 'emails.verification-code',
            with: [
                'code' => $this->verificationCode->code,
                'userName' => $this->userName,
                'email' => $this->verificationCode->email,
                'expiresAt' => $this->verificationCode->expires_at->format('H:i'),
            ],
        );
    }



    public function attachments(): array
    {
        return [];
    }
}
