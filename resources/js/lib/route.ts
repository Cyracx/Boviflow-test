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
        'animals.export': () => '/animals/export',
        'animals.show': (animalId) => `/animals/${animalId}`,
        'users.index': () => '/users',
        'users.store': () => '/users',
        'users.edit': (userId) => `/users/${userId}/edit`,
        'users.update': (userId) => `/users/${userId}`,
        'users.destroy': (userId) => `/users/${userId}`,
        'users.updateRole': (userId) => `/users/${userId}/update-role`,
        'api.users': () => '/api/users',
        'api.analytics.dashboard-stats': () => '/api/analytics/dashboard-stats',
        'api.analytics.species-distribution': () => '/api/analytics/species-distribution',
        'api.analytics.weight-growth': () => '/api/analytics/weight-growth',
        'api.analytics.cost-analysis': () => '/api/analytics/cost-analysis',
        'api.analytics.monthly-expenses': () => '/api/analytics/monthly-expenses',
        'api.analytics.health-alerts': () => '/api/analytics/health-alerts',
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
