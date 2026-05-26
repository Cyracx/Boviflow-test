<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\App;

class SettingsController extends Controller
{


    public function changeLanguage(Request $request)
    {
        $validated = $request->validate([
            'locale' => 'required|in:en,es'
        ]);

        $user = Auth::user();
        if ($user) {
            $user->update(['locale' => $validated['locale']]);


            App::setLocale($validated['locale']);


            Auth::setUser($user);
        }

        return back();
    }
}
