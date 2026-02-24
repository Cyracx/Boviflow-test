<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\App;

class SettingsController extends Controller
{
    /**
     * Change user language preference
     */
    public function changeLanguage(Request $request)
    {
        $validated = $request->validate([
            'locale' => 'required|in:en,es'
        ]);

        $user = Auth::user();
        if ($user) {
            $user->update(['locale' => $validated['locale']]);
            
            // Set the locale immediately for the response
            App::setLocale($validated['locale']);
            
            // Refresh the user in the Auth guard
            Auth::setUser($user);
        }

        return back();
    }
}
