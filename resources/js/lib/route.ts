


interface RouteParams {
    [key: string]: string | number;
}

export function route(
    name: string,
    params?: RouteParams | string | number,
): string {
    const routes: {
        [key: string]: (params?: RouteParams | string | number) => string;
    } = {

        'animals.index': () => '/animals',
        'animals.store': () => '/animals',
        'animals.export': () => '/animals/export',
        'animals.show': (animalId) => `/animals/${animalId}`,


        'health-records.store': (animalId) =>
            `/animals/${animalId}/health-records`,
        'health-records.update': (healthRecordId) =>
            `/health-records/${healthRecordId}`,
        'health-records.destroy': (healthRecordId) =>
            `/health-records/${healthRecordId}`,


        'feed-records.store': (animalId) => `/animals/${animalId}/feed-records`,
        'feed-records.update': (feedRecordId) =>
            `/feed-records/${feedRecordId}`,
        'feed-records.destroy': (feedRecordId) =>
            `/feed-records/${feedRecordId}`,


        'reproductive-records.store': (animalId) =>
            `/animals/${animalId}/reproductive-records`,
        'reproductive-records.update': (reproductiveRecordId) =>
            `/reproductive-records/${reproductiveRecordId}`,
        'reproductive-records.destroy': (reproductiveRecordId) =>
            `/reproductive-records/${reproductiveRecordId}`,


        'users.index': () => '/users',
        'users.store': () => '/users',
        'users.edit': (userId) => `/users/${userId}/edit`,
        'users.update': (userId) => `/users/${userId}`,
        'users.destroy': (userId) => `/users/${userId}`,
        'users.updateRole': (userId) => `/users/${userId}/update-role`,


        'food-inventory.index': () => '/food-inventory',
        'food-inventory.create': () => '/food-inventory/create',
        'food-inventory.store': () => '/food-inventory',
        'food-inventory.edit': (foodInventoryId) =>
            `/food-inventory/${foodInventoryId}/edit`,
        'food-inventory.update': (foodInventoryId) =>
            `/food-inventory/${foodInventoryId}`,
        'food-inventory.destroy': (foodInventoryId) =>
            `/food-inventory/${foodInventoryId}`,


        'medicine-inventory.index': () => '/medicine-inventory',
        'medicine-inventory.create': () => '/medicine-inventory/create',
        'medicine-inventory.store': () => '/medicine-inventory',
        'medicine-inventory.edit': (medicineInventoryId) =>
            `/medicine-inventory/${medicineInventoryId}/edit`,
        'medicine-inventory.update': (medicineInventoryId) =>
            `/medicine-inventory/${medicineInventoryId}`,
        'medicine-inventory.destroy': (medicineInventoryId) =>
            `/medicine-inventory/${medicineInventoryId}`,


        'corrals.index': () => '/corrals',
        'corrals.create': () => '/corrals/create',
        'corrals.store': () => '/corrals',
        'corrals.show': (corralId) => `/corrals/${corralId}`,
        'corrals.edit': (corralId) => `/corrals/${corralId}/edit`,
        'corrals.update': (corralId) => `/corrals/${corralId}`,
        'corrals.destroy': (corralId) => `/corrals/${corralId}`,


        'pen-movements.index': () => '/pen-movements',
        'pen-movements.animal-history': (animalId) =>
            `/animals/${animalId}/pen-movements`,
        'pen-movements.move': (animalId) =>
            `/animals/${animalId}/move-to-corral`,
        'pen-movements.exit': (animalId) => `/animals/${animalId}/exit-corral`,


        'api.users': () => '/api/users',
        'api.analytics.dashboard-stats': () => '/api/analytics/dashboard-stats',
        'api.analytics.species-distribution': () =>
            '/api/analytics/species-distribution',
        'api.analytics.weight-growth': () => '/api/analytics/weight-growth',
        'api.analytics.cost-analysis': () => '/api/analytics/cost-analysis',
        'api.analytics.monthly-expenses': () =>
            '/api/analytics/monthly-expenses',
        'api.analytics.health-alerts': () => '/api/analytics/health-alerts',


        'deleted-records.index': () => '/deleted-records',
        'deleted-records.restore': () => '/deleted-records/restore',
        'deleted-records.restore-multiple': () =>
            '/deleted-records/restore-multiple',
        'deleted-records.force-delete': () => '/deleted-records/force-delete',
    };

    if (routes[name]) {
        return routes[name](params);
    }

    throw new Error(`Route '${name}' not found`);
}


declare global {
    function route(
        name: string,
        params?: RouteParams | string | number,
    ): string;
}


if (typeof window !== 'undefined') {
    (window as unknown as Record<string, unknown>).route = route;
}
