export {};

interface RouteParams {
    [key: string]: string | number;
}

declare global {
    function route(name: string, params?: RouteParams | string | number): string;
}
