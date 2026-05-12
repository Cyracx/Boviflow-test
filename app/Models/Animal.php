<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;
use App\Helpers\NumberFormatter;
use App\Traits\FormattedNumbers;
use App\Traits\AuditableTrait;
use App\Models\HealthRecord;
use App\Scopes\TenantScope;

class Animal extends Model
{
    use HasFactory, FormattedNumbers, SoftDeletes, AuditableTrait;
    protected $fillable = [
        'uuid',
        'farm_id',
        'species_id',
        'ear_number',
        'sex',
        'breed',
        'birth_date',
        'entry_date',
        'birth_weight',
        'weaning_weight',
        'weaning_age_days',
        'one_year_weight',
        'current_weight',
        'current_weight_date',
        'status',
        'reason_for_removal',
        'purpose',
        'mating_date',
        'insemination_date',
        'calving_date',
        'father_id',
        'mother_id',
        'current_corral_id',
        'cached_health_score',
        'cached_total_cost',
        'cached_at'
    ];

    protected $appends = [
        'daily_weight_gain',
        'cost_per_kg_gained',
        'profitability_score',
        'is_pregnant',
        'gestation_days',
        'formatted_age',
        'reproductive_score',
        'last_calving_interval',
        // Valores formateados con unidades
        'birth_weight_formatted',
        'weaning_weight_formatted',
        'weaning_age_days_formatted',
        'one_year_weight_formatted',
        'current_weight_formatted',
        'daily_weight_gain_formatted',
        'total_cost_formatted',
        'cost_per_kg_formatted',
        'gestation_days_formatted',
        'last_calving_interval_formatted',
    ];

    protected $casts = [
        'birth_date' => 'date',
        'entry_date' => 'date',
        'current_weight_date' => 'date',
        'mating_date' => 'date',
        'insemination_date' => 'date',
        'calving_date' => 'date',
    ];

    public function healthRecords(): HasMany
    {
        return $this->hasMany(HealthRecord::class);
    }

    public function feedRecords(): HasMany
    {
        return $this->hasMany(FeedRecord::class);
    }

    public function milkRecords(): HasMany
    {
        return $this->hasMany(MilkRecord::class);
    }

    public function milkLactationSummaries()
    {
        return $this->hasMany(MilkLactationSummary::class);
    }

    public function reproductiveRecords(): HasMany
    {
        return $this->hasMany(ReproductiveRecord::class);
    }

    // Pen and Corral relationships
    public function currentCorral(): BelongsTo
    {
        return $this->belongsTo(Corral::class, 'current_corral_id');
    }

    public function penMovements(): HasMany
    {
        return $this->hasMany(AnimalPenMovement::class);
    }

    // Species relationship
    public function species(): BelongsTo
    {
        return $this->belongsTo(Species::class, 'species_id');
    }

    // Farm relationship
    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    // Genealogical relationships
    public function father(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'father_id');
    }

    public function mother(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'mother_id');
    }

    public function sons(): HasMany
    {
        return $this->hasMany(Animal::class, 'father_id');
    }

    public function daughters(): HasMany
    {
        return $this->hasMany(Animal::class, 'mother_id');
    }

    public function children(): HasMany
    {
        // This will return all children (both from father and mother perspectives)
        // Note: For mothers, use this; for fathers use sons()
        return $this->hasMany(Animal::class, 'mother_id');
    }

    /**
     * Boot the model.
     * Genera automáticamente un UUID cuando se crea un nuevo animal.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::addGlobalScope(new TenantScope());

        static::creating(function ($model) {
            if (empty($model->uuid)) {
                $model->uuid = Str::uuid();
            }
        });
    }

    /**
     * Obtener el key para las rutas.
     * Usar UUID en lugar de ID numérico para mejor seguridad.
     */
    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    protected function dailyWeightGain(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->current_weight || !$this->birth_date) return 0;

                $endDate = $this->current_weight_date ? Carbon::parse($this->current_weight_date) : now();
                $ageInDays = Carbon::parse($this->birth_date)->diffInDays($endDate);

                if ($ageInDays === 0) return 0;

                $gain = ($this->current_weight - $this->birth_weight) / $ageInDays;

                return round($gain, 3);
            }
        );
    }

    protected function totalCost(): Attribute
    {
        return Attribute::make(
            get: function () {
                // Solo usar el valor cacheado, NO hacer queries
                return (float) ($this->cached_total_cost ?? 0);
            }
        );
    }

    protected function costPerKgGained(): Attribute
    {
        return Attribute::make(
            get: function () {
                $totalCost = $this->total_cost;
                $weightGained = ($this->current_weight ?? 0) - ($this->birth_weight ?? 0);

                if ($weightGained <= 0) {
                    return 0;
                }

                return round($totalCost / $weightGained, 2);
            }
        );
    }

    protected function profitabilityScore(): Attribute
    {
        return Attribute::make(
            get: function () {
                $costPerKg = $this->cost_per_kg_gained;
                $dailyGain = $this->daily_weight_gain;

                if ($dailyGain <= 0) {
                    return 999999;
                }

                return round($costPerKg / $dailyGain, 2);
            }
        );
    }

    protected function isPregnant(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->insemination_date && !$this->mating_date) {
                    return false;
                }

                $referenceDate = $this->insemination_date ?? $this->mating_date;
                $daysSinceReference = Carbon::parse($referenceDate)->diffInDays(now());

                if ($this->calving_date && Carbon::parse($this->calving_date)->isPast()) {
                    return false;
                }

                // Usar los días de gestación de la especie, o fallback a 300 (bovino)
                $gestationDaysMax = $this->species?->getGestationDaysMax() ?? 300;

                return $daysSinceReference >= 1 && $daysSinceReference <= $gestationDaysMax;
            }
        );
    }

    protected function gestationDays(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->insemination_date && !$this->mating_date) {
                    return 0;
                }

                $referenceDate = $this->insemination_date ?? $this->mating_date;
                return (int) Carbon::parse($referenceDate)->diffInDays(now());
            }
        );
    }

    protected function healthScore(): Attribute
    {
        return Attribute::make(
            get: function () {
                // Calcular health_score en tiempo real
                $score = 100;

                // 1. Chequeo médico reciente
                $lastHealthCheck = $this->healthRecords()
                    ->orderBy('record_date', 'desc')
                    ->value('record_date');

                if (!$lastHealthCheck || Carbon::parse($lastHealthCheck)->diffInMonths(now()) > 3) {
                    $score -= 20;
                }

                // 2. Costos de salud comparado con su especie
                $thisAnimalHealthCost = $this->healthRecords()->sum('cost');
                $speciesAvgHealthCost = $this->getSpeciesAverageHealthCost();

                if ($speciesAvgHealthCost > 0 && $thisAnimalHealthCost > ($speciesAvgHealthCost * 1.2)) {
                    $score -= 10;
                }

                // 3. Vacunas vencidas
                $overdueVaccines = $this->healthRecords()
                    ->where('next_dose_date', '<', now())
                    ->count();

                $score -= ($overdueVaccines * 15);

                // 4. Ganancia de peso comparado con su especie
                if ($this->daily_weight_gain !== null && $this->daily_weight_gain > 0) {
                    $speciesAvgGain = $this->getSpeciesAverageDailyGain();

                    if ($speciesAvgGain > 0 && $this->daily_weight_gain < ($speciesAvgGain * 0.8)) {
                        $score -= 10;
                    }
                }

                // 5. Registros de alimentación recientes
                $lastFeedRecord = $this->feedRecords()
                    ->orderBy('record_date', 'desc')
                    ->value('record_date');

                if (!$lastFeedRecord || Carbon::parse($lastFeedRecord)->diffInDays(now()) > 30) {
                    $score -= 15;
                }

                return max(0, min(100, (int) round($score)));
            }
        );
    }

    /**
     * Obtiene la ganancia de peso promedio para la especie del animal
     */
    private function getSpeciesAverageDailyGain(): float
    {
        $cacheKey = 'species_avg_daily_gain_' . ($this->species_id ?? 'null');

        return cache()->remember($cacheKey, 3600, function () {
            $query = Animal::where('status', 'active')
                ->whereNotNull('current_weight')
                ->whereNotNull('birth_date')
                ->whereNotNull('current_weight_date');

            if ($this->species_id) {
                $query->where('species_id', $this->species_id);
            } else {
                $query->whereNull('species_id');
            }

            // Obtener animales con sus pesos
            $animals = $query->select(['id', 'birth_date', 'birth_weight', 'current_weight', 'current_weight_date'])->get();

            if ($animals->isEmpty()) {
                return 0;
            }

            // Calcular ganancia diaria por animal en PHP
            $dailyGains = $animals->map(function ($a) {
                $ageInDays = Carbon::parse($a->birth_date)->diffInDays(
                    $a->current_weight_date ? Carbon::parse($a->current_weight_date) : now()
                );

                if ($ageInDays === 0) {
                    return 0;
                }

                return ((float)$a->current_weight - (float)$a->birth_weight) / $ageInDays;
            });

            // Retornar promedio
            return $dailyGains->count() > 0 ? $dailyGains->average() : 0;
        });
    }

    /**
     * Obtiene el costo de salud promedio para la especie del animal
     */
    private function getSpeciesAverageHealthCost(): float
    {
        $cacheKey = 'species_avg_health_cost_' . ($this->species_id ?? 'null');

        return cache()->remember($cacheKey, 3600, function () {
            $query = Animal::where('status', 'active');

            if ($this->species_id) {
                $query->where('species_id', $this->species_id);
            } else {
                $query->whereNull('species_id');
            }

            // Obtener animales activos
            $activeAnimalIds = $query->pluck('id');

            if ($activeAnimalIds->isEmpty()) {
                return 0;
            }

            // Calcular promedio de costos por animal usando raw SQL
            $avgCost = HealthRecord::whereIn('animal_id', $activeAnimalIds)
                ->selectRaw('AVG(cost) as avg_cost')
                ->value('avg_cost');

            return (float) ($avgCost ?? 0);
        });
    }

    public function getQrUrl(): string
    {
        return url(route('animals.show', $this->uuid, false));
    }

    protected function formattedAge(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->birth_date) return 'N/A';

                $now = now();
                $birthDate = Carbon::parse($this->birth_date);

                $years = (int) $birthDate->diffInYears($now);
                $monthsAfterYears = (int) $birthDate->copy()->addYears($years)->diffInMonths($now);

                if ($years > 0) {
                    $yearText = $years === 1 ? 'año' : 'años';
                    if ($monthsAfterYears > 0) {
                        $monthText = $monthsAfterYears === 1 ? 'mes' : 'meses';
                        return "{$years} {$yearText} {$monthsAfterYears} {$monthText}";
                    }
                    return "{$years} {$yearText}";
                } elseif ($monthsAfterYears > 0) {
                    $monthText = $monthsAfterYears === 1 ? 'mes' : 'meses';
                    return "{$monthsAfterYears} {$monthText}";
                } else {
                    $days = (int) $birthDate->diffInDays($now);
                    $dayText = $days === 1 ? 'día' : 'días';
                    return "{$days} {$dayText}";
                }
            }
        );
    }

    protected function lastCalvingInterval(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->calving_date) return null;

                return now()->diffInDays(Carbon::parse($this->calving_date));
            }
        );
    }

    protected function reproductiveScore(): Attribute
    {
        return Attribute::make(
            get: function () {
                $score = 0;

                // Si está preñada, score alto
                if ($this->is_pregnant) {
                    $score += 40;
                }

                // Si tuvo partos exitosos
                if ($this->calving_date) {
                    $daysFromLastCalving = $this->last_calving_interval;

                    // Óptimo: 280-365 días entre partos
                    if ($daysFromLastCalving >= 280 && $daysFromLastCalving <= 365) {
                        $score += 30;
                    } elseif ($daysFromLastCalving > 365) {
                        $score += 10; // Mucho tiempo sin parir
                    } elseif ($daysFromLastCalving >= 150) {
                        $score += 20; // Recuperándose
                    }
                }

                // Si fue inseminada/montada recientemente
                if ($this->mating_date || $this->insemination_date) {
                    $referenceDate = $this->insemination_date ?? $this->mating_date;
                    $daysFromReference = Carbon::parse($referenceDate)->diffInDays(now());

                    if ($daysFromReference <= 90) {
                        $score += 20;
                    }
                }

                return min(100, $score);
            }
        );
    }

    /**
     * ACCESSORS FORMATEADOS CON UNIDADES
     * Estos retornan valores con unidades de medida para mostrar en tablas
     */

    protected function birthWeightFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => NumberFormatter::weight($this->birth_weight, 1)
        );
    }

    protected function weaningWeightFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->weaning_weight ? NumberFormatter::weight($this->weaning_weight, 1) : 'N/A'
        );
    }

    protected function weaningAgeDaysFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->weaning_age_days ? NumberFormatter::days($this->weaning_age_days) : 'N/A'
        );
    }

    protected function oneYearWeightFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->one_year_weight ? NumberFormatter::weight($this->one_year_weight, 1) : 'N/A'
        );
    }

    protected function currentWeightFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->current_weight ? NumberFormatter::weight($this->current_weight, 1) : 'N/A'
        );
    }

    protected function dailyWeightGainFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => NumberFormatter::dailyGain($this->daily_weight_gain, 2)
        );
    }

    protected function totalCostFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => '$' . NumberFormatter::format($this->total_cost, 2) . ' MXN'
        );
    }

    protected function costPerKgFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => NumberFormatter::costPerKg($this->cost_per_kg_gained, 2)
        );
    }

    protected function gestationDaysFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => NumberFormatter::days($this->gestation_days)
        );
    }

    protected function lastCalvingIntervalFormatted(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->last_calving_interval ? NumberFormatter::days($this->last_calving_interval) : 'N/A'
        );
    }

    // ========== SCOPES ==========

    /**
     * Filtrar animales por especie
     */
    public function scopeBySpecies($query, $speciesId)
    {
        return $query->where('species_id', $speciesId);
    }

    /**
     * Filtrar animales por nombre de especie
     */
    public function scopeBySpeciesName($query, $speciesName)
    {
        return $query->whereHas('species', fn($q) => $q->where('name', $speciesName));
    }

    /**
     * Filtrar animales activos de una especie
     */
    public function scopeActiveBySpecies($query, $speciesId)
    {
        return $query->where('species_id', $speciesId)
            ->where('status', 'active');
    }

    /**
     * Comparar animales dentro de la misma especie
     */
    public function scopeWithinSpecies($query, Animal $animal)
    {
        return $query->where('species_id', $animal->species_id)
            ->where('id', '!=', $animal->id);
    }

    /**
     * Agrupar por especie con estadísticas
     */
    public function scopeWithSpeciesStats($query)
    {
        return $query->select('animals.*')
            ->selectRaw('COUNT(*) OVER (PARTITION BY species_id) as species_count')
            ->selectRaw('AVG(daily_weight_gain) OVER (PARTITION BY species_id) as species_avg_weight_gain')
            ->with('species');
    }
}
