<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VerificationCode extends Model
{
    protected $fillable = ['email', 'code', 'expires_at', 'verified'];

    protected $casts = [
        'expires_at' => 'datetime',
    ];



    public static function generateCode(): string
    {
        return str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }



    public static function createForEmail(string $email, int $expiresInMinutes = 15): self
    {

        self::where('email', $email)->where('verified', false)->delete();

        return self::create([
            'email' => $email,
            'code' => self::generateCode(),
            'expires_at' => now()->addMinutes($expiresInMinutes),
        ]);
    }



    public static function isValid(string $email, string $code): ?self
    {
        return self::where('email', $email)
            ->where('code', $code)
            ->where('verified', false)
            ->where('expires_at', '>', now())
            ->first();
    }



    public function markAsVerified(): void
    {
        $this->update(['verified' => true]);
    }
}
