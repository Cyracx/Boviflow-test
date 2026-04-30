export interface HealthRecord {
    id: number;
    animal_id: number;
    record_date: string;
    type: 'vaccine' | 'dewormer' | 'vitamin' | 'treatment';
    medication_name: string;
    next_dose_date: string | null;
    cost: number;
    notes: string | null;
}

export interface FeedRecord {
    id: number;
    animal_id: number;
    record_date: string;
    feed_type: string;
    quantity_kg: number;
    cost: number;
}

export interface ReproductiveRecord {
    id: number;
    animal_id: number;
    mating_date: string | null;
    insemination_date: string | null;
    calving_date: string | null;
    status: string;
    notes: string | null;
}

export interface Corral {
    id: number;
    name: string;
    type: string;
    location: string;
    capacity?: number;
    current_occupancy?: number;
    occupancy_percentage?: number;
}

export interface Animal {
    id: number;
    ear_number: string;
    sex?: 'M' | 'F';
    birth_date: string;
    birth_weight: number;
    weaning_weight?: number | null;
    weaning_age_days?: number | null;
    one_year_weight?: number | null;
    current_weight?: number | null;
    current_weight_date?: string | null;
    mating_date?: string;
    insemination_date?: string;
    calving_date?: string;
    status: string;
    daily_weight_gain: number;
    total_cost: number;
    cost_per_kg_gained: number;
    health_score: number;
    profitability_score: number;
    is_pregnant?: boolean;
    gestation_days?: number;
    father_id?: number | null;
    mother_id?: number | null;
    health_records?: HealthRecord[];
    feed_records?: FeedRecord[];
    reproductive_records?: ReproductiveRecord[];
    created_at?: string;
    updated_at?: string;
    // Propiedades formateadas
    birth_weight_formatted?: string;
    weaning_weight_formatted?: string;
    weaning_age_days_formatted?: string;
    one_year_weight_formatted?: string;
    current_weight_formatted?: string;
    daily_weight_gain_formatted?: string;
    total_cost_formatted?: string;
    cost_per_kg_formatted?: string;
    gestation_days_formatted?: string;
    formatted_age?: string;
    reproductive_score?: number;
    last_calving_interval?: number | null;
    last_calving_interval_formatted?: string;
    // Información de corral
    current_corral_id?: number | null;
    current_corral?: Corral | null;
}
