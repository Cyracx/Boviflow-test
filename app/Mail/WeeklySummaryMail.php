<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WeeklySummaryMail extends Mailable
{
    use Queueable, SerializesModels;

    public User $user;
    public array $summaryData;

    /**
     * Create a new message instance.
     */
    public function __construct(User $user, array $summaryData)
    {
        $this->user = $user;
        $this->summaryData = $summaryData;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Resumen Semanal de Tu Hato - BoviFlow',
            replyTo: [
                new Address(config('mail.from.address'), config('mail.from.name')),
            ],
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.weekly-summary',
            with: [
                'user' => $this->user,
                'totalAnimals' => $this->summaryData['totalAnimals'],
                'pendingVaccines' => $this->summaryData['pendingVaccines'],
                'upcomingVaccines' => $this->summaryData['upcomingVaccines'],
                'expectedCalvings' => $this->summaryData['expectedCalvings'],
                'lowPerformers' => $this->summaryData['lowPerformers'],
                'weeklySpending' => $this->summaryData['weeklySpending'],
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
