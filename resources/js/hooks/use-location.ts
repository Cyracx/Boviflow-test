import { usePage } from '@inertiajs/react';

export function useLocation() {
    const { url } = usePage();

    return {
        pathname: url,
        href: url,
    };
}
