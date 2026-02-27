<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class ProtectUser extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:protect-user {user_id} {--unprotect}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Proteger o desproteger un usuario de ser eliminado';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $userId = $this->argument('user_id');
        $unprotect = $this->option('unprotect');

        $user = User::find($userId);

        if (!$user) {
            $this->error("Usuario con ID {$userId} no encontrado.");
            return;
        }

        if ($unprotect) {
            $user->update(['protected_from_deletion' => false]);
            $this->info("Usuario {$user->name} ({$user->email}) ahora puede ser eliminado.");
        } else {
            $user->update(['protected_from_deletion' => true]);
            $this->info("Usuario {$user->name} ({$user->email}) está protegido de eliminación.");
        }
    }
}
