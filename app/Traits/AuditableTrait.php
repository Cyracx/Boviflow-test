<?php

namespace App\Traits;

use Illuminate\Support\Facades\Auth;

/**
 * Trait para automatizar la auditoría de modelos
 * Registra automáticamente created_by, updated_by y deleted_by
 */
trait AuditableTrait
{
    /**
     * Ejecutarse cuando el modelo sea creado
     */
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
                // Solo asignar deleted_by si el modelo usa SoftDeletes
                if (method_exists($model, 'isSoftDeleting') && $model->isSoftDeleting()) {
                    $model->deleted_by = Auth::id();
                    $model->save();
                } elseif (!method_exists($model, 'isSoftDeleting')) {
                    // Para modelos que usan forceDelete, registrar deleted_by de todas formas
                    $model->deleted_by = Auth::id();
                    $model->save();
                }
            }
        });
    }

    /**
     * Obtener el usuario que creó el registro
     */
    public function createdByUser()
    {
        return $this->belongsTo(\App\Models\User::class, 'created_by');
    }

    /**
     * Obtener el usuario que actualizó el registro
     */
    public function updatedByUser()
    {
        return $this->belongsTo(\App\Models\User::class, 'updated_by');
    }

    /**
     * Obtener el usuario que eliminó el registro
     */
    public function deletedByUser()
    {
        return $this->belongsTo(\App\Models\User::class, 'deleted_by');
    }
}
