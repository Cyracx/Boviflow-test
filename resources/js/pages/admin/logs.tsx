import React, { useState, useEffect, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTranslation } from '@/hooks/use-translation';
import {
    Search,
    RefreshCw,
    Download,
    MoreHorizontal,
    Copy,
    ArrowUp,
    ArrowDown,
    AlignLeft,
    AlignJustify,
    Check,
} from 'lucide-react';

interface LogsProps {
    logs: string[];
}

type LogLevel = 'all' | 'error' | 'warning' | 'info';
type TimeRange = 'all' | '1h' | '4h' | '24h' | '2d' | '7d';

function classifyLog(line: string): 'error' | 'warning' | 'info' | 'default' {
    if (
        line.includes('.ERROR') ||
        line.includes('Exception') ||
        line.includes('CRITICAL')
    )
        return 'error';
    if (line.includes('.WARNING') || line.includes('WARN')) return 'warning';
    if (line.includes('.INFO') || line.includes('DEBUG')) return 'info';
    return 'default';
}

function parseLogDate(line: string): Date | null {
    const match = line.match(/\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\]/);
    if (!match) return null;
    return new Date(match[1].replace(' ', 'T'));
}

function getRangeCutoff(range: TimeRange): Date | null {
    if (range === 'all') return null;
    const now = new Date();
    const ms: Record<string, number> = {
        '1h': 60 * 60 * 1000,
        '4h': 4 * 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '2d': 2 * 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
    };
    return new Date(now.getTime() - ms[range]);
}

const levelStyles: Record<string, string> = {
    error: 'text-destructive',
    warning: 'text-yellow-500 dark:text-yellow-400',
    info: 'text-muted-foreground',
    default: 'text-foreground/70',
};

export default function AdminLogs({ logs: initialLogs }: LogsProps) {
    const { t } = useTranslation();
    const { props } = usePage<{ logs: string[] }>();
    const [logs, setLogs] = useState(initialLogs);
    const [search, setSearch] = useState('');
    const [level, setLevel] = useState<LogLevel>('all');
    const [range, setRange] = useState<TimeRange>('all');
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [expandAll, setExpandAll] = useState(false);
    const [copied, setCopied] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    // Sincronizar logs cuando Inertia refresca la página (recarga parcial)
    useEffect(() => {
        setLogs(props.logs);
    }, [props.logs]);

    useEffect(() => {
        if (!autoRefresh) return;
        const interval = setInterval(() => {
            // Recarga parcial Inertia: sólo actualiza la prop 'logs' sin navegar
            router.reload({ only: ['logs'], preserveScroll: true });
        }, 5000);
        return () => clearInterval(interval);
    }, [autoRefresh]);

    const cutoff = getRangeCutoff(range);

    const filteredLogs = logs
        .filter((log) => {
            if (search && !log.toLowerCase().includes(search.toLowerCase()))
                return false;
            if (level !== 'all') {
                const classified = classifyLog(log);
                if (classified !== level) return false;
            }
            if (cutoff) {
                const date = parseLogDate(log);
                if (!date || date < cutoff) return false;
            }
            return true;
        })
        .sort((a, b) => {
            const da = parseLogDate(a)?.getTime() ?? 0;
            const db = parseLogDate(b)?.getTime() ?? 0;
            return sortOrder === 'asc' ? da - db : db - da;
        });

    const handleDownload = () => {
        const blob = new Blob([filteredLogs.join('\n')], {
            type: 'text/plain',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `app-logs-${new Date().toISOString().slice(0, 10)}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(filteredLogs.join('\n')).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const levelOptions: { value: LogLevel; label: string }[] = [
        { value: 'all', label: t('admin.logs_all_levels') },
        { value: 'error', label: t('admin.logs_error') },
        { value: 'warning', label: t('admin.logs_warning') },
        { value: 'info', label: t('admin.logs_info') },
    ];

    const rangeOptions: { value: TimeRange; label: string }[] = [
        { value: 'all', label: t('admin.logs_range_all') },
        { value: '1h', label: t('admin.logs_range_1h') },
        { value: '4h', label: t('admin.logs_range_4h') },
        { value: '24h', label: t('admin.logs_range_24h') },
        { value: '2d', label: t('admin.logs_range_2d') },
        { value: '7d', label: t('admin.logs_range_7d') },
    ];

    return (
        <AdminLayout
            title={t('admin.logs')}
            breadcrumbs={[{ title: t('admin.logs'), href: '/admin/logs' }]}
        >
            <Head title={t('admin.logs')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            {t('admin.logs_title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t('admin.logs_desc')}
                        </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDownload}
                            className="gap-1.5 text-muted-foreground hover:text-foreground"
                        >
                            <Download className="h-4 w-4" />
                            {t('admin.logs_download')}
                        </Button>
                        <Button
                            variant={autoRefresh ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setAutoRefresh(!autoRefresh)}
                            className="gap-1.5"
                        >
                            <RefreshCw
                                className={`h-4 w-4 ${autoRefresh ? 'animate-spin' : ''}`}
                                style={{ animationDuration: '3s' }}
                            />
                            {autoRefresh
                                ? t('admin.logs_auto_refresh')
                                : t('admin.logs_refresh_disabled')}
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-9 w-9 p-0"
                                >
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuItem
                                    onClick={handleCopy}
                                    className="gap-2"
                                >
                                    {copied ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                    {t('admin.logs_copy')}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('admin.logs_order_by')}
                                </DropdownMenuLabel>
                                <DropdownMenuRadioGroup
                                    value={sortOrder}
                                    onValueChange={(v) =>
                                        setSortOrder(v as 'asc' | 'desc')
                                    }
                                >
                                    <DropdownMenuRadioItem
                                        value="asc"
                                        className="gap-2"
                                    >
                                        <ArrowUp className="h-4 w-4" />
                                        {t('admin.logs_ascending')}
                                    </DropdownMenuRadioItem>
                                    <DropdownMenuRadioItem
                                        value="desc"
                                        className="gap-2"
                                    >
                                        <ArrowDown className="h-4 w-4" />
                                        {t('admin.logs_descending')}
                                    </DropdownMenuRadioItem>
                                </DropdownMenuRadioGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => setExpandAll(!expandAll)}
                                    className="gap-2"
                                >
                                    {expandAll ? (
                                        <AlignLeft className="h-4 w-4" />
                                    ) : (
                                        <AlignJustify className="h-4 w-4" />
                                    )}
                                    {expandAll
                                        ? t('admin.logs_collapse')
                                        : t('admin.logs_expand')}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative max-w-md flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder={t('admin.logs_search_placeholder')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value as LogLevel)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-none"
                    >
                        {levelOptions.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>
                    <select
                        value={range}
                        onChange={(e) => setRange(e.target.value as TimeRange)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-none"
                    >
                        {rangeOptions.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Terminal */}
                <div className="overflow-hidden rounded-lg border border-border bg-card">
                    {/* Terminal bar */}
                    <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-full border border-border bg-muted" />
                            <span className="h-3 w-3 rounded-full border border-border bg-muted" />
                            <span className="h-3 w-3 rounded-full border border-border bg-muted" />
                        </div>
                        <span className="text-xs text-muted-foreground">
                            storage/logs/laravel.log — {filteredLogs.length}{' '}
                            {t('admin.logs_total')}
                        </span>
                        <div className="w-16" />
                    </div>

                    {/* Log content */}
                    <div className="h-130 overflow-y-auto p-4 font-mono text-xs leading-5">
                        {filteredLogs.length === 0 ? (
                            <p className="py-8 text-center text-muted-foreground">
                                {search
                                    ? t('admin.logs_no_results')
                                    : t('admin.logs_empty')}
                            </p>
                        ) : (
                            filteredLogs.map((log, i) => (
                                <div
                                    key={i}
                                    className={`py-0.5 ${expandAll ? '' : 'truncate'} ${levelStyles[classifyLog(log)]}`}
                                    title={expandAll ? undefined : log}
                                >
                                    {log}
                                </div>
                            ))
                        )}
                        <div ref={bottomRef} />
                    </div>
                </div>

                <p className="text-xs text-muted-foreground">
                    {autoRefresh
                        ? t('admin.logs_auto_refresh_hint')
                        : t('admin.logs_refresh_disabled')}
                </p>
            </div>
        </AdminLayout>
    );
}
