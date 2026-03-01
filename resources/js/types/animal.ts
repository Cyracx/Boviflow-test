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

export interface Animal {
    id: number;
    ear_number: string;
    sex?: 'M' | 'F';
    birth_date: string;
    birth_weight: number;
    weaning_weight?: number | null;
    one_year_weight?: number | null;
    current_weight?: number | null;
    current_weight_date?: string | null;
    mating_date?: string | null;
    insemination_date?: string | null;
    calving_date?: string | null;
    status: string;
    daily_weight_gain: number;
    total_cost: number;
    health_records?: HealthRecord[];
    feed_records?: FeedRecord[];
    reproductive_records?: ReproductiveRecord[];
    created_at?: string;
    updated_at?: string;
}