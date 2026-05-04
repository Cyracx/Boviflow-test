import { QrCode, Download, Copy, AlertCircle } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { Animal } from '@/types/animal';

interface QRCodeSectionProps {
    animal: Animal;
}

export default function QRCodeSection({ animal }: QRCodeSectionProps) {
    const { t } = useTranslation();
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const qrUrl = `/animals/${animal.uuid}/qrcode`;

    const handleDownload = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(qrUrl);
            if (!response.ok) {
                throw new Error('Failed to download QR code');
            }

            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `qr-${animal.ear_number}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Error downloading QR code',
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCopyUrl = () => {
        const fullUrl = `${window.location.origin}${qrUrl}`;
        navigator.clipboard.writeText(fullUrl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="rounded-lg border border-border p-6">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
                    <QrCode className="h-5 w-5" />
                    {t('animals_show.qr_code')}
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* QR Code Display */}
                <div className="flex flex-col items-center justify-center rounded-lg bg-muted/40 p-6">
                    {error ? (
                        <div className="flex flex-col items-center gap-2 text-center">
                            <AlertCircle className="h-12 w-12 text-destructive" />
                            <p className="text-sm text-destructive">{error}</p>
                        </div>
                    ) : (
                        <>
                            <img
                                src={qrUrl}
                                alt={`QR Code for animal ${animal.ear_number}`}
                                className="h-48 w-48 rounded-lg border-2 border-border bg-white p-2"
                                onError={() =>
                                    setError(t('animals.qr_download_error'))
                                }
                            />
                            <p className="mt-2 text-xs text-muted-foreground">
                                {t('animals_show.qr_description')}
                            </p>
                        </>
                    )}
                </div>

                {/* Actions */}
                <div className="flex flex-col justify-center gap-4">
                    <div>
                        <p className="mb-2 text-sm font-medium text-foreground">
                            {t('animals_show.qr_actions')}
                        </p>
                        <button
                            onClick={handleDownload}
                            disabled={loading || !!error}
                            className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                        >
                            <Download className="h-4 w-4" />
                            {loading ? 'Descargando...' : t('buttons.download')}
                        </button>

                        <button
                            onClick={handleCopyUrl}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                        >
                            <Copy className="h-4 w-4" />
                            {copied
                                ? t('buttons.copied')
                                : t('buttons.copy_link')}
                        </button>
                    </div>

                    <div className="rounded-lg bg-muted/40 p-4">
                        <p className="mb-2 text-xs font-medium text-muted-foreground">
                            {t('animals_show.qr_info')}
                        </p>
                        <dl className="space-y-2 text-xs">
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    {t('animals_show.qr_animal_id')}:
                                </dt>
                                <dd className="font-mono font-semibold text-foreground">
                                    {animal.id}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    {t('animals_show.qr_ear_number')}:
                                </dt>
                                <dd className="font-mono font-semibold text-foreground">
                                    {animal.ear_number}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    {t('animals_show.qr_status')}:
                                </dt>
                                <dd className="font-mono font-semibold text-foreground capitalize">
                                    {animal.status}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        {t('animals_show.qr_help')}
                    </p>
                </div>
            </div>
        </div>
    );
}
