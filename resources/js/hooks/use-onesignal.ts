import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

declare global {
    interface Window {
        OneSignal?: any;
        OneSignalDeferred?: any[];
    }
}

export function useOneSignal(userId?: number) {
    const { addToast } = useToast();

    useEffect(() => {
        if (typeof window === 'undefined' || !window.OneSignal) {
            console.debug('OneSignal not available');
            return;
        }

        const initOneSignal = () => {
            const OneSignal = window.OneSignal;

            if (!OneSignal) return;

            try {

                if (userId) {
                    try {
                        OneSignal.setExternalId(userId.toString());
                    } catch (e) {
                        console.debug('Could not set external ID:', e);
                    }
                }


                try {
                    OneSignal.on(
                        'subscriptionChange',
                        (isSubscribed: boolean) => {
                            if (isSubscribed) {
                                addToast({
                                    title: 'Notificaciones habilitadas',
                                    description:
                                        'Recibirás alertas en tiempo real',
                                    variant: 'default',
                                });
                            }
                        },
                    );
                } catch (e) {
                    console.debug('Could not setup subscription listener:', e);
                }


                try {
                    OneSignal.on('notificationDisplay', (notification: any) => {
                        console.log('Notification received:', notification);
                    });
                } catch (e) {
                    console.debug('Could not setup notification listener:', e);
                }



                try {
                    OneSignal.Slidedown?.showSlidedownPrompt?.();
                } catch (error) {
                    console.debug('Slidedown prompt not available:', error);
                }
            } catch (error) {
                console.debug('OneSignal initialization error:', error);

            }
        };


        if (window.OneSignalDeferred) {
            window.OneSignalDeferred.push(initOneSignal);
        } else {
            initOneSignal();
        }
    }, [userId, addToast]);

    return {
        isAvailable: typeof window !== 'undefined' && !!window.OneSignal,
    };
}
