import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';
import { initializeTheme } from './hooks/use-appearance';
import { TranslationProvider } from './contexts/translation-context';
import { ToastProvider } from './contexts/toast-context';
import { AlertsContextProvider } from './contexts/alerts-context';
import './lib/route'; // Initialize route helper

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);
        const pageProps = props.initialPage.props as unknown as {
            translations?: Record<string, any>;
            locale?: string;
        };
        const { translations = {}, locale = 'en' } = pageProps;

        root.render(
            <StrictMode>
                <TranslationProvider
                    initialTranslations={translations}
                    initialLocale={locale}
                >
                    <ToastProvider>
                        <AlertsContextProvider>
                            <App {...props} />
                        </AlertsContextProvider>
                    </ToastProvider>
                </TranslationProvider>
            </StrictMode>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
