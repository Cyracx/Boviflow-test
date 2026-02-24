<?php

namespace App\Notifications;

use App\Models\Alert;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class HealthAlertNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $alert;

    /**
     * Create a new notification instance.
     */
    public function __construct(Alert $alert)
    {
        $this->alert = $alert;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $animalInfo = $this->alert->animal ? "Animal: {$this->alert->animal->ear_number}" : '';
        
        return (new MailMessage)
            ->subject($this->alert->title)
            ->greeting("Hello, {$notifiable->name}!")
            ->line($this->alert->description)
            ->action('View Details', url('/dashboard'))
            ->line('Livestock Control System');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'alert_id' => $this->alert->id,
            'animal_id' => $this->alert->animal_id,
            'type' => $this->alert->type,
            'title' => $this->alert->title,
            'description' => $this->alert->description,
        ];
    }
}
