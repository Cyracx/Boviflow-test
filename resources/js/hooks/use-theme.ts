import { useEffect, useState } from 'react';

export function useTheme() {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        // Detectar tema inicial
        const dark =
            window.matchMedia &&
            window.matchMedia('(prefers-color-scheme: dark)').matches;
        setIsDark(dark);

        // Escuchar cambios de tema
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = (e: MediaQueryListEvent) => {
            setIsDark(e.matches);
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    return {
        isDark,
        colors: {
            background: isDark ? '#0a0a0a' : '#ffffff',
            text: isDark ? '#e5e7eb' : '#333333',
            gridLines: isDark ? '#3f3f3f' : '#e5e7eb',
            legend: isDark ? '#ffffff' : '#333333',
        },
    };
}
