<?php

namespace App\Traits;

use Illuminate\Support\Facades\Auth;



trait AuditableTrait
{


    public static function bootAuditableTrait(): void
    {
        static::creating(function ($model) {
            if (Auth::check()) {
                $model->created_by = Auth::id();
            }
        });

        static::updating(function ($model) {
            if (Auth::check()) {
                $model->updated_by = Auth::id();
            }
        });

        static::deleting(function ($model) {
            if (Auth::check()) {

                if (method_exists($model, 'isSoftDeleting') && $model->isSoftDeleting()) {
                    $model->deleted_by = Auth::id();
                    $model->save();
                } elseif (!method_exists($model, 'isSoftDeleting')) {

                    $model->deleted_by = Auth::id();
                    $model->save();
                }
            }
        });
    }



    public function createdByUser()
    {
        return $this->belongsTo(\App\Models\User::class, 'created_by');
    }



    public function updatedByUser()
    {
        return $this->belongsTo(\App\Models\User::class, 'updated_by');
    }



    public function deletedByUser()
    {
        return $this->belongsTo(\App\Models\User::class, 'deleted_by');
    }
}
