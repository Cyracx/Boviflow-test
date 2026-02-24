Hello {{ $notifiable->name }},

An important reminder for your livestock control farm.

{{ $alert->description }}

---

Alert Type: {{ ucfirst(str_replace('_', ' ', $alert->type)) }}
Date: {{ now()->format('d/m/Y H:i') }}

Please check the dashboard for more details.

Best regards,
Livestock Control System
