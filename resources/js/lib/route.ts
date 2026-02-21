/**
 * Generate a route URL using Laravel route names and parameters
 * This provides a simple route helper for client-side navigation
 */

interface RouteParams {
    [key: string]: string | number;
}

export function route(name: string, params?: RouteParams | string | number): string {
    const routes: { [key: string]: (params?: RouteParams | string | number) => string } = {
        'health-records.store': (animalId) => `/animals/${animalId}/health-records`,
        'feed-records.store': (animalId) => `/animals/${animalId}/feed-records`,
        'animals.store': () => '/animals',
        'users.store': () => '/users',
        'users.destroy': (userId) => `/users/${userId}`,
        'users.updateRole': (userId) => `/users/${userId}/update-role`,
    };

    if (routes[name]) {
        return routes[name](params);
    }

    throw new Error(`Route '${name}' not found`);
}

// Make route function available globally
declare global {
    function route(name: string, params?: RouteParams | string | number): string;
}

// Assign to window for global access
if (typeof window !== 'undefined') {
    (window as unknown as Record<string, unknown>).route = route;
}
