<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class ResetPasswordNotification extends ResetPassword
{
    /**
     * Build the mail representation of the notification.
     */
    public function toMail($notifiable)
    {
        $url = url(
            config('app.url') .
            route('password.reset', [
                'token' => $this->token,
                'email' => $notifiable->getEmailForPasswordReset(),
            ], false)
        );

        return (new MailMessage())
            ->subject('Password Reset Request')
            ->view('emails.reset-password', [
                'url' => $url,
                'actionText' => 'Reset Password',
                'displayableUrl' => $url,
                'name' => $notifiable->name,
            ]);
    }
}
