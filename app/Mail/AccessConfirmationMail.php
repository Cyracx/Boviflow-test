<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AccessConfirmationMail extends Mailable
{
    use Queueable, SerializesModels;



    public function __construct(
        public string $userName = 'Usuario',
        public string $email = '',
        public string $confirmationLink = ''
    ) {}



    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Confirma tu acceso a Boviflow',
        );
    }



    public function content(): Content
    {
        return new Content(
            view: 'emails.access-confirmation',
            with: [
                'userName' => $this->userName,
                'email' => $this->email,
                'confirmationLink' => $this->confirmationLink,
            ],
        );
    }



    public function attachments(): array
    {
        return [];
    }
}
