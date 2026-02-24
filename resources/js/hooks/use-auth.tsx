import { usePage } from '@inertiajs/react';

interface User {
    id: number;
    name: string;
    email: string;
    locale?: string;
    [key: string]: any;
}

interface Auth {
    user: User | null;
}

export function useAuth() {
    const { auth } = usePage().props as { auth: Auth };
    
    return {
        user: auth?.user || null,
    };
}
