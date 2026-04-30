import { Head } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Syringe,
    Baby,
    Weight,
    Bug,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    backgroundColor: string;
    borderColor: string;
    extendedProps: {
        animal_id: number;
        animal_number: string;
        type: string;
        daysUntil?: number;
        [key: string]: unknown;
    };
}

const eventTypeConfig = {
    vaccine: {
        label: 'Vacunas',
        icon: Syringe,
        badgeVariant: 'default' as const,
    },
    calving: {
        label: 'Partos',
        icon: Baby,
        badgeVariant: 'secondary' as const,
    },
    weigh: {
        label: 'Pesajes',
        icon: Weight,
        badgeVariant: 'default' as const,
    },
    dewormer: {
        label: 'Desparasitantes',
        icon: Bug,
        badgeVariant: 'secondary' as const,
    },
};

export default function Calendar() {
    const { t } = useTranslation();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [filterType, setFilterType] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        fetch('/api/calendar/events')
            .then((response) => response.json())
            .then((data) => {
                setEvents(data);
                setLoading(false);
            })
            .catch((error) => {
                console.error('Error fetching calendar events:', error);
                setLoading(false);
            });
    }, []);

    const getDaysInMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const filteredEvents = filterType
        ? events.filter((e) => e.extendedProps.type === filterType)
        : events;

    const monthEvents = filteredEvents.filter((event) => {
        const eventDate = new Date(event.start);
        return (
            eventDate.getMonth() === currentDate.getMonth() &&
            eventDate.getFullYear() === currentDate.getFullYear()
        );
    });

    const previousMonth = () => {
        setCurrentDate(
            new Date(currentDate.getFullYear(), currentDate.getMonth() - 1),
        );
    };

    const nextMonth = () => {
        setCurrentDate(
            new Date(currentDate.getFullYear(), currentDate.getMonth() + 1),
        );
    };

    const getEventSummary = () => {
        return {
            vaccine: events.filter((e) => e.extendedProps.type === 'vaccine')
                .length,
            calving: events.filter((e) => e.extendedProps.type === 'calving')
                .length,
            weigh: events.filter((e) => e.extendedProps.type === 'weigh')
                .length,
            dewormer: events.filter((e) => e.extendedProps.type === 'dewormer')
                .length,
        };
    };

    const renderCalendar = () => {
        const daysInMonth = getDaysInMonth(currentDate);
        const firstDay = getFirstDayOfMonth(currentDate);
        const days = [];

        // Empty cells
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="bg-muted p-3"></div>);
        }

        // Days of month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth(),
                day,
            );
            const dateString = date.toISOString().split('T')[0];
            const dayEvents = monthEvents.filter((e) => e.start === dateString);
            const isToday = date.toDateString() === new Date().toDateString();

            days.push(
                <div
                    key={day}
                    className={`min-h-24 cursor-pointer border-r border-b border-border p-3 transition-all ${
                        isToday
                            ? 'bg-background ring-2 ring-blue-500 ring-inset'
                            : 'bg-background hover:bg-muted'
                    }`}
                    onClick={() => {
                        if (dayEvents.length > 0) {
                            setSelectedDay(day);
                            setIsDialogOpen(true);
                        }
                    }}
                >
                    <div className="flex items-center justify-between">
                        <span
                            className={`text-sm font-semibold ${
                                isToday
                                    ? 'inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white'
                                    : 'text-foreground'
                            }`}
                        >
                            {day}
                        </span>
                        {dayEvents.length > 0 && (
                            <Badge variant="secondary" className="text-xs">
                                {dayEvents.length}
                            </Badge>
                        )}
                    </div>

                    {dayEvents.length > 0 && (
                        <div className="mt-2 space-y-1">
                            {dayEvents.slice(0, 1).map((event) => {
                                const config =
                                    eventTypeConfig[
                                        event.extendedProps
                                            .type as keyof typeof eventTypeConfig
                                    ];
                                return (
                                    <Badge
                                        key={event.id}
                                        variant={config.badgeVariant}
                                        className="block w-full overflow-hidden text-center text-xs text-ellipsis whitespace-nowrap"
                                        title={event.title}
                                    >
                                        {event.title}
                                    </Badge>
                                );
                            })}
                            {dayEvents.length > 1 && (
                                <p className="text-xs text-muted-foreground">
                                    +{dayEvents.length - 1} más
                                </p>
                            )}
                        </div>
                    )}
                </div>,
            );
        }

        return days;
    };

    const getSelectedDayEvents = () => {
        if (!selectedDay) return [];
        const date = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            selectedDay,
        );
        const dateString = date.toISOString().split('T')[0];
        return monthEvents.filter((e) => e.start === dateString);
    };

    if (loading) {
        return (
            <AppLayout>
                <Head title="Calendario" />
                <div className="flex h-screen items-center justify-center">
                    <div className="text-center">
                        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-muted border-t-blue-600"></div>
                        <p className="text-muted-foreground">
                            Cargando calendario...
                        </p>
                    </div>
                </div>
            </AppLayout>
        );
    }

    const eventSummary = getEventSummary();

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('nav.calendar') || 'Calendario', href: '/calendar' },
            ]}
        >
            <Head title="Calendario" />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('nav.calendar') || 'Calendario'}
                    </h1>
                </div>

                {/* Month Navigation */}
                <div className="flex items-center justify-between rounded-lg border border-border bg-background p-6">
                    <Button onClick={previousMonth} variant="outline" size="sm">
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <h2 className="text-lg font-semibold text-foreground">
                        {new Date(
                            currentDate.getFullYear(),
                            currentDate.getMonth(),
                        ).toLocaleDateString('es-ES', {
                            month: 'long',
                            year: 'numeric',
                        })}
                    </h2>

                    <Button onClick={nextMonth} variant="outline" size="sm">
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-2">
                    {[
                        { type: null, label: 'Todos' },
                        { type: 'vaccine', label: 'Vacunas' },
                        { type: 'calving', label: 'Partos' },
                        { type: 'weigh', label: 'Pesajes' },
                        { type: 'dewormer', label: 'Desparasitantes' },
                    ].map(({ type, label }) => (
                        <Button
                            key={type || 'all'}
                            onClick={() => setFilterType(type as string | null)}
                            variant={
                                filterType === type ? 'default' : 'outline'
                            }
                            size="sm"
                        >
                            {type &&
                            eventTypeConfig[
                                type as keyof typeof eventTypeConfig
                            ]
                                ? (() => {
                                      const Icon =
                                          eventTypeConfig[
                                              type as keyof typeof eventTypeConfig
                                          ].icon;
                                      return (
                                          <span className="flex items-center gap-2">
                                              <Icon className="h-3.5 w-3.5" />
                                              {label}
                                          </span>
                                      );
                                  })()
                                : label}
                        </Button>
                    ))}
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    {[
                        {
                            key: 'vaccine',
                            config: eventTypeConfig.vaccine,
                            count: eventSummary.vaccine,
                        },
                        {
                            key: 'calving',
                            config: eventTypeConfig.calving,
                            count: eventSummary.calving,
                        },
                        {
                            key: 'weigh',
                            config: eventTypeConfig.weigh,
                            count: eventSummary.weigh,
                        },
                        {
                            key: 'dewormer',
                            config: eventTypeConfig.dewormer,
                            count: eventSummary.dewormer,
                        },
                    ].map(({ key, config, count }) => {
                        const Icon = config.icon;
                        return (
                            <div
                                key={key}
                                className="rounded-lg border border-border bg-background p-4"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">
                                            {config.label}
                                        </p>
                                        <p className="mt-2 text-2xl font-bold text-foreground">
                                            {count}
                                        </p>
                                    </div>
                                    <Icon className="h-6 w-6 text-muted-foreground" />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Calendar Grid */}
                <div className="overflow-hidden rounded-lg border border-border bg-background">
                    {/* Day headers */}
                    <div className="grid grid-cols-7 divide-x divide-border bg-muted">
                        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sab'].map(
                            (day) => (
                                <div
                                    key={day}
                                    className="p-3 text-center text-sm font-semibold text-foreground"
                                >
                                    {day}
                                </div>
                            ),
                        )}
                    </div>

                    {/* Calendar days */}
                    <div className="grid grid-cols-7">{renderCalendar()}</div>
                </div>

                {/* Day Events Modal */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="text-base">
                                {selectedDay &&
                                    new Date(
                                        currentDate.getFullYear(),
                                        currentDate.getMonth(),
                                        selectedDay,
                                    ).toLocaleDateString('es-ES', {
                                        weekday: 'short',
                                        day: 'numeric',
                                        month: 'short',
                                    })}
                            </DialogTitle>
                        </DialogHeader>

                        <div className="max-h-[60vh] space-y-2 overflow-y-auto">
                            {getSelectedDayEvents().length > 0 ? (
                                getSelectedDayEvents().map((event) => {
                                    const config =
                                        eventTypeConfig[
                                            event.extendedProps
                                                .type as keyof typeof eventTypeConfig
                                        ];
                                    const Icon = config.icon;

                                    return (
                                        <div
                                            key={event.id}
                                            className="flex items-start gap-2 rounded-md border border-border bg-background p-2.5"
                                        >
                                            <Icon className="h-4 w-4 text-foreground" />
                                            <div className="shrink-0 pt-0.5"></div>
                                            <div className="min-w-0 flex-1">
                                                <div className="mb-0.5 flex items-center gap-2">
                                                    <p className="truncate text-xs font-semibold text-foreground">
                                                        {event.title}
                                                    </p>
                                                </div>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    <span className="font-medium text-foreground">
                                                        {event.extendedProps
                                                            .animal_number ||
                                                            'Animal'}
                                                    </span>
                                                </p>
                                                <div className="mt-0.5">
                                                    <Badge
                                                        variant={
                                                            config.badgeVariant
                                                        }
                                                        className="h-5 text-xs"
                                                    >
                                                        {config.label}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="py-4 text-center text-xs text-muted-foreground">
                                    No hay eventos para este día
                                </p>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
