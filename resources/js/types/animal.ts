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

export interface Animal {
    id: number;
    ear_number: string;
    birth_date: string;
    birth_weight: number;
    current_weight: number;
    status: string;
    daily_weight_gain: number;
    total_cost: number;
    health_records?: HealthRecord[];
    feed_records?: FeedRecord[];
}