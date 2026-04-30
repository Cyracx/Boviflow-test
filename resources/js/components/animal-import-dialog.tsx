import {
    Download,
    Upload,
    FileUp,
    CheckCircle,
    AlertCircle,
    Info,
    Loader2,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';

interface ImportResult {
    success: boolean;
    imported: number;
    failed: number;
    errors: string[];
    message: string;
}

export default function AnimalImportDialog({
    isOpen,
    onClose,
    onSuccess,
}: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<ImportResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const { t } = useTranslation();

    const handleDownloadTemplate = async () => {
        try {
            const response = await fetch('/animals/import-template');
            if (!response.ok) throw new Error('Download failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `animals_template_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download template error:', error);
            setError(t('animals.import_error_occurred'));
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            const file = files[0];

            const validTypes = [
                'text/csv',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'application/vnd.ms-excel',
            ];
            if (
                !validTypes.includes(file.type) &&
                !file.name.endsWith('.csv') &&
                !file.name.endsWith('.xlsx') &&
                !file.name.endsWith('.xls')
            ) {
                setError(t('animals.import_invalid_format'));
                return;
            }

            if (file.size > 10 * 1024 * 1024) {
                setError(t('animals.import_file_too_large'));
                return;
            }

            setSelectedFile(file);
            setError(null);
            setResult(null);
        }
    };

    const handleImport = async () => {
        if (!selectedFile) {
            setError(t('animals.import_no_file_selected'));
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);

            // Get CSRF token from meta tag
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');
            if (!csrfToken) {
                throw new Error('CSRF token not found');
            }

            const response = await fetch('/animals/import', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    Accept: 'application/json',
                },
            });

            const data = (await response.json()) as ImportResult;

            if (response.ok) {
                setResult(data);
                if (data.success) {
                    // Reset form and close after 2 seconds
                    setTimeout(() => {
                        setSelectedFile(null);
                        onSuccess();
                        onClose();
                    }, 2000);
                }
            } else {
                // Check if this is an import result with partial success (422)
                if (data.imported !== undefined || data.failed !== undefined) {
                    // This is a partial import result - show as result
                    setResult(data);
                } else {
                    // This is a validation error or other error
                    setError(data.message || t('animals.import_upload_failed'));
                }
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : t('animals.import_error_occurred'),
            );
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {t('animals.import_dialog_title')}
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        {t('animals.import_instructions')}
                    </DialogDescription>
                </DialogHeader>

                {/* Instructions */}
                {!result && (
                    <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
                        <div className="flex gap-3">
                            <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
                            <div className="text-sm">
                                <p className="font-semibold text-blue-900 dark:text-blue-200">
                                    {t('animals.import_instructions')}
                                </p>
                                <p className="mt-1 text-blue-800 dark:text-blue-300">
                                    {t('animals.import_instructions_detail')}
                                </p>
                                <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-blue-800 dark:text-blue-300">
                                    <li>
                                        {t('animals.import_required_fields')}
                                    </li>
                                    <li>
                                        {t('animals.import_optional_fields_1')}
                                    </li>
                                    <li>
                                        {t('animals.import_optional_fields_2')}
                                    </li>
                                    <li>
                                        {t('animals.import_optional_fields_3')}
                                    </li>
                                </ul>
                                <Button
                                    onClick={handleDownloadTemplate}
                                    variant="ghost"
                                    size="sm"
                                    className="mt-2 h-auto p-0 text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                                >
                                    <Download className="mr-1 h-3 w-3" />
                                    {t('animals.import_download_template')}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* File Selection */}
                {!result && (
                    <>
                        <div className="mt-4">
                            <label
                                htmlFor="file-input"
                                className="mb-2 block text-sm font-medium text-foreground"
                            >
                                {t('animals.import_select_file')}
                            </label>
                            <div className="relative cursor-pointer rounded-lg border-2 border-dashed border-border p-6 text-center transition-colors hover:border-primary">
                                <input
                                    id="file-input"
                                    type="file"
                                    onChange={handleFileSelect}
                                    accept=".csv,.xlsx,.xls"
                                    className="hidden"
                                    disabled={isLoading}
                                />
                                <label
                                    htmlFor="file-input"
                                    className="block cursor-pointer"
                                >
                                    <div className="text-muted-foreground">
                                        <FileUp className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                                        {selectedFile ? (
                                            <>
                                                <p className="font-medium text-foreground">
                                                    {selectedFile.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {(
                                                        selectedFile.size / 1024
                                                    ).toFixed(2)}{' '}
                                                    KB
                                                </p>
                                            </>
                                        ) : (
                                            <>
                                                <p className="font-medium text-foreground">
                                                    {t(
                                                        'animals.import_click_to_select',
                                                    )}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {t(
                                                        'animals.import_or_drag_drop',
                                                    )}
                                                </p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {t(
                                                        'animals.import_file_format',
                                                    )}
                                                </p>
                                            </>
                                        )}
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="mt-4 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
                                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                                <p className="text-sm text-red-700 dark:text-red-300">
                                    {error}
                                </p>
                            </div>
                        )}

                        {/* Buttons */}
                        <div className="mt-6 flex gap-3">
                            <Button
                                onClick={onClose}
                                disabled={isLoading}
                                variant="outline"
                                className="flex-1"
                            >
                                {t('animals.import_cancel')}
                            </Button>
                            <Button
                                onClick={handleImport}
                                disabled={!selectedFile || isLoading}
                                className="flex-1"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {t('animals.import_importing')}
                                    </>
                                ) : (
                                    <>
                                        <Upload className="mr-2 h-4 w-4" />
                                        {t('animals.import_button')}
                                    </>
                                )}
                            </Button>
                        </div>
                    </>
                )}

                {/* Result Message */}
                {result && (
                    <div
                        className={`mt-4 rounded-lg border p-4 ${
                            result.success
                                ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
                                : 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20'
                        }`}
                    >
                        <div className="flex gap-3">
                            {result.success ? (
                                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
                            ) : (
                                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-600 dark:text-yellow-400" />
                            )}
                            <div className="flex-1 text-sm">
                                <p
                                    className={`font-semibold ${
                                        result.success
                                            ? 'text-green-900 dark:text-green-200'
                                            : 'text-yellow-900 dark:text-yellow-200'
                                    }`}
                                >
                                    {result.success
                                        ? t('animals.import_success_message')
                                        : t('animals.import_partial_message')}
                                </p>
                                <div
                                    className={`mt-2 text-xs ${
                                        result.success
                                            ? 'text-green-800 dark:text-green-300'
                                            : 'text-yellow-800 dark:text-yellow-300'
                                    }`}
                                >
                                    <p>
                                        {t('animals.import_imported')}:{' '}
                                        {result.imported}
                                    </p>
                                    {result.failed > 0 && (
                                        <>
                                            <p>
                                                {t('animals.import_failed')}:{' '}
                                                {result.failed}
                                            </p>
                                            {result.errors.length > 0 && (
                                                <div className="mt-2 max-h-40 overflow-y-auto">
                                                    <p className="mb-1 font-medium">
                                                        {t(
                                                            'animals.import_errors',
                                                        )}
                                                        :
                                                    </p>
                                                    <ul className="space-y-1">
                                                        {result.errors
                                                            .slice(0, 5)
                                                            .map((err, idx) => (
                                                                <li key={idx}>
                                                                    • {err}
                                                                </li>
                                                            ))}
                                                        {result.errors.length >
                                                            5 && (
                                                            <li>
                                                                ...{' '}
                                                                {t(
                                                                    'common.and',
                                                                )}{' '}
                                                                {result.errors
                                                                    .length -
                                                                    5}{' '}
                                                                {t(
                                                                    'common.more_errors',
                                                                )}
                                                            </li>
                                                        )}
                                                    </ul>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                                {result.success && (
                                    <p className="mt-3 text-xs text-muted-foreground">
                                        {t('animals.import_closing_soon')}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
