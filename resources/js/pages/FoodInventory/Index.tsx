import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import AppLayout from '@/layouts/app-layout';
import { useTranslation } from '@/hooks/use-translation';
import { useToast } from '@/hooks/use-toast';
import { formatNumber, formatCurrency } from '@/utils/format-number';
import AddFoodInventoryModal from '@/components/add-food-inventory-modal';
import EditFoodInventoryModal from '@/components/edit-food-inventory-modal';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';

interface FoodItem {
    id: number;
    name: string;
    type: string;
    quantity_kg: number;
    unit_price: number;
    total_value: number;
    supplier: string;
    purchase_date: string;
    expiration_date: string;
    status: 'available' | 'low_stock' | 'expired' | 'used';
    notes: string | null;
    created_by: number;
    updated_by: number;
    created_at: string;
    updated_at: string;
}

interface Props {
    foodInventory: {
        data: FoodItem[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
}

const typeVariants: Record<
    string,
    'default' | 'secondary' | 'destructive' | 'outline'
> = {
    hay: 'default',
    grain: 'secondary',
    silage: 'default',
    supplement: 'secondary',
    formula: 'destructive',
    other: 'outline',
};

const statusVariants: Record<
    string,
    'default' | 'secondary' | 'destructive' | 'outline'
> = {
    available: 'default',
    low_stock: 'secondary',
    expired: 'destructive',
    used: 'outline',
};

export default function FoodInventoryIndex({ foodInventory }: Props) {
    const { t } = useTranslation();
    const { toast } = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const filteredAndSorted = useMemo(() => {
        let filtered = foodInventory.data.filter((item) => {
            const matchesSearch =
                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType =
                typeFilter === 'all' || item.type === typeFilter;
            const matchesStatus =
                statusFilter === 'all' || item.status === statusFilter;

            return matchesSearch && matchesType && matchesStatus;
        });

        filtered.sort((a, b) => {
            const aDate = new Date(a.updated_at).getTime();
            const bDate = new Date(b.updated_at).getTime();
            return sortOrder === 'asc' ? aDate - bDate : bDate - aDate;
        });

        return filtered;
    }, [foodInventory.data, searchTerm, typeFilter, statusFilter, sortOrder]);

    const totalPages = Math.ceil(filteredAndSorted.length / itemsPerPage);
    const paginatedItems = filteredAndSorted.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage,
    );

    const handleEdit = (item: FoodItem) => {
        setEditingItem(item);
        setIsEditModalOpen(true);
    };

    const handleDelete = (id: number) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (!deleteId) return;

        setIsDeleting(true);
        router.delete(route('food-inventory.destroy', deleteId), {
            onSuccess: () => {
                toast({
                    title: 'Éxito',
                    description: 'Alimento eliminado correctamente',
                });
                setDeleteId(null);
            },
            onError: (error: any) => {
                toast({
                    title: 'Error',
                    description:
                        error.error || 'No se pudo eliminar el alimento',
                    variant: 'destructive',
                });
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('nav.food_inventory'), href: '/food-inventory' },
            ]}
        >
            <Head title={t('nav.food_inventory')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('nav.food_inventory')}
                    </h1>
                    <Button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        {t('food_inventory.add_new')}
                    </Button>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <div className="rounded-lg border border-border bg-background p-4">
                        <p className="text-xs font-medium text-muted-foreground uppercase">
                            Total artículos
                        </p>
                        <p className="mt-2 text-2xl font-bold text-foreground">
                            {foodInventory.data.length}
                        </p>
                    </div>
                    <div className="rounded-lg border border-border bg-background p-4">
                        <p className="text-xs font-medium text-muted-foreground uppercase">
                            Total kg
                        </p>
                        <p className="mt-2 text-2xl font-bold text-foreground">
                            {formatNumber(
                                foodInventory.data.reduce(
                                    (sum, item) => sum + item.quantity_kg,
                                    0,
                                ),
                            )}
                        </p>
                    </div>
                    <div className="rounded-lg border border-border bg-background p-4">
                        <p className="text-xs font-medium text-muted-foreground uppercase">
                            Valor total
                        </p>
                        <p className="mt-2 text-2xl font-bold text-foreground">
                            {formatCurrency(
                                foodInventory.data.reduce(
                                    (sum, item) => sum + item.total_value,
                                    0,
                                ),
                            )}
                        </p>
                    </div>
                    <div className="rounded-lg border border-border bg-background p-4">
                        <p className="text-xs font-medium text-muted-foreground uppercase">
                            Vencidos
                        </p>
                        <p className="mt-2 text-2xl font-bold text-foreground">
                            {
                                foodInventory.data.filter(
                                    (i) => i.status === 'expired',
                                ).length
                            }
                        </p>
                    </div>
                </div>

                {/* Search, Sort and Filters */}
                <div className="space-y-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-end">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Buscar por nombre o proveedor..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full rounded-lg border border-input bg-background py-2 pr-10 pl-10 text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                            />
                            {searchTerm && (
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setCurrentPage(1);
                                    }}
                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <select
                            value={typeFilter}
                            onChange={(e) => {
                                setTypeFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                        >
                            <option value="all">Todos los tipos</option>
                            <option value="hay">Heno</option>
                            <option value="grain">Grano</option>
                            <option value="silage">Ensilaje</option>
                            <option value="supplement">Suplemento</option>
                            <option value="formula">Fórmula</option>
                            <option value="other">Otro</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                        >
                            <option value="all">Todos los estados</option>
                            <option value="available">Disponible</option>
                            <option value="low_stock">Poco stock</option>
                            <option value="expired">Vencido</option>
                            <option value="used">Usado</option>
                        </select>

                        <select
                            value={sortOrder}
                            onChange={(e) => {
                                setSortOrder(e.target.value as 'asc' | 'desc');
                                setCurrentPage(1);
                            }}
                            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                        >
                            <option value="desc">Más recientes</option>
                            <option value="asc">Más antiguos</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted">
                                <tr className="text-left text-xs font-semibold">
                                    <th className="px-4 py-3">Nombre</th>
                                    <th className="px-4 py-3">Tipo</th>
                                    <th className="px-4 py-3">Cantidad</th>
                                    <th className="px-4 py-3">P. Unitario</th>
                                    <th className="px-4 py-3">Total</th>
                                    <th className="px-4 py-3">Proveedor</th>
                                    <th className="px-4 py-3">Vencimiento</th>
                                    <th className="px-4 py-3">Estado</th>
                                    <th className="px-4 py-3">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {paginatedItems && paginatedItems.length > 0 ? (
                                    paginatedItems.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-muted/50"
                                        >
                                            <td className="px-4 py-3 text-xs font-semibold text-foreground">
                                                {item.name}
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                <Badge
                                                    variant={
                                                        typeVariants[item.type]
                                                    }
                                                >
                                                    {t(
                                                        `food_inventory.${item.type}`,
                                                    )}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {formatNumber(item.quantity_kg)}{' '}
                                                kg
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {formatCurrency(
                                                    item.unit_price,
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-semibold text-foreground">
                                                {formatCurrency(
                                                    item.total_value,
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {item.supplier || '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {new Date(
                                                    item.expiration_date,
                                                ).toLocaleDateString('es-ES')}
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                <Badge
                                                    variant={
                                                        statusVariants[
                                                            item.status
                                                        ]
                                                    }
                                                >
                                                    {t(
                                                        `food_inventory.${item.status}`,
                                                    )}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={() =>
                                                            handleEdit(item)
                                                        }
                                                    >
                                                        <Edit2 className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={() =>
                                                            handleDelete(
                                                                item.id,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="h-3 w-3 text-red-500" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="px-4 py-8 text-center text-sm text-muted-foreground"
                                        >
                                            No hay registros
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">
                            Mostrando {(currentPage - 1) * itemsPerPage + 1} a{' '}
                            {Math.min(
                                currentPage * itemsPerPage,
                                filteredAndSorted.length,
                            )}{' '}
                            de {filteredAndSorted.length} registros
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    setCurrentPage(Math.max(1, currentPage - 1))
                                }
                                disabled={currentPage === 1}
                            >
                                Anterior
                            </Button>
                            {Array.from(
                                { length: totalPages },
                                (_, i) => i + 1,
                            ).map((page) => (
                                <Button
                                    key={page}
                                    variant={
                                        page === currentPage
                                            ? 'default'
                                            : 'outline'
                                    }
                                    size="sm"
                                    onClick={() => setCurrentPage(page)}
                                >
                                    {page}
                                </Button>
                            ))}
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    setCurrentPage(
                                        Math.min(totalPages, currentPage + 1),
                                    )
                                }
                                disabled={currentPage === totalPages}
                            >
                                Siguiente
                            </Button>
                        </div>
                    </div>
                )}

                {/* Add Food Modal */}
                <AddFoodInventoryModal
                    open={isModalOpen}
                    onOpenChange={setIsModalOpen}
                />

                {/* Edit Food Modal */}
                <EditFoodInventoryModal
                    open={isEditModalOpen}
                    onOpenChange={setIsEditModalOpen}
                    foodItem={editingItem}
                    onSuccess={() => {
                        window.location.reload();
                    }}
                />

                {/* Delete Confirmation Dialog */}
                <Dialog
                    open={deleteId !== null}
                    onOpenChange={() => setDeleteId(null)}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Eliminar alimento</DialogTitle>
                            <DialogDescription>
                                ¿Está seguro de que desea eliminar este
                                alimento? Esta acción no se puede deshacer.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setDeleteId(null)}
                                disabled={isDeleting}
                            >
                                Cancelar
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={confirmDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Eliminando...' : 'Eliminar'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
