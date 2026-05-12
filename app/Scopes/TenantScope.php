<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Auth;

class TenantScope implements Scope
{
    /**
     * Apply the scope to a given Eloquent query builder.
     */
    public function apply(Builder $builder, Model $model): void
    {
        // Solo aplicar si hay farm_id en sesión y el modelo tiene la columna farm_id
        if (Auth::check() && session('farm_id') && $model->getTable() !== 'farms') {
            $builder->where('farm_id', session('farm_id'));
        }
    }
}
