import { Link } from '@inertiajs/react';
import { FileText, Download } from 'lucide-react';
import React from 'react';

export default function ReportsMenu() {
    return (
        <div className="space-y-4">
            <h3 className="mb-4 text-lg font-bold text-foreground">
                Available Reports
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* Cost Report */}
                <a
                    href="/reports/feed-costs"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <div className="cursor-pointer rounded-lg border border-border p-4 transition-shadow hover:shadow-lg">
                        <div className="mb-3 flex items-start justify-between">
                            <FileText className="h-6 w-6 text-orange-600" />
                            <Download className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <h4 className="mb-1 font-semibold text-foreground">
                            Cost Report
                        </h4>
                        <p className="text-sm text-muted-foreground">
                            Detailed analysis of feed expenses by animal
                        </p>
                        <p className="mt-2 text-xs text-orange-600">PDF</p>
                    </div>
                </a>

                {/* Health Inventory */}
                <a
                    href="/reports/health-inventory"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <div className="cursor-pointer rounded-lg border border-border p-4 transition-shadow hover:shadow-lg">
                        <div className="mb-3 flex items-start justify-between">
                            <FileText className="h-6 w-6 text-red-600" />
                            <Download className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <h4 className="mb-1 font-semibold text-foreground">
                            Health Inventory
                        </h4>
                        <p className="text-sm text-muted-foreground">
                            Vaccine control and pending boosters
                        </p>
                        <p className="mt-2 text-xs text-red-600">PDF</p>
                    </div>
                </a>

                {/* Export Animals */}
                <a
                    href="/animals/export"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <div className="cursor-pointer rounded-lg border border-border p-4 transition-shadow hover:shadow-lg">
                        <div className="mb-3 flex items-start justify-between">
                            <FileText className="h-6 w-6 text-green-600" />
                            <Download className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <h4 className="mb-1 font-semibold text-foreground">
                            Export Inventory
                        </h4>
                        <p className="text-sm text-muted-foreground">
                            Complete download of animals in Excel format
                        </p>
                        <p className="mt-2 text-xs text-green-600">XLSX</p>
                    </div>
                </a>

                {/* User Manager */}
                <Link href="/users">
                    <div className="cursor-pointer rounded-lg border border-border p-4 transition-shadow hover:shadow-lg">
                        <div className="mb-3 flex items-start justify-between">
                            <FileText className="h-6 w-6 text-blue-600" />
                        </div>
                        <h4 className="mb-1 font-semibold text-foreground">
                            User Management
                        </h4>
                        <p className="text-sm text-muted-foreground">
                            Manage users, roles and online status
                        </p>
                        <p className="mt-2 text-xs text-blue-600">Panel</p>
                    </div>
                </Link>

                {/* Animals */}
                <Link href="/animals">
                    <div className="cursor-pointer rounded-lg border border-border p-4 transition-shadow hover:shadow-lg">
                        <div className="mb-3 flex items-start justify-between">
                            <FileText className="h-6 w-6 text-purple-600" />
                        </div>
                        <h4 className="mb-1 font-semibold text-foreground">
                            Animal Inventory
                        </h4>
                        <p className="text-sm text-muted-foreground">
                            View complete table and create individual records
                        </p>
                        <p className="mt-2 text-xs text-purple-600">List</p>
                    </div>
                </Link>

                {/* Health Records */}
                <Link href="/health-records">
                    <div className="cursor-pointer rounded-lg border border-border p-4 transition-shadow hover:shadow-lg">
                        <div className="mb-3 flex items-start justify-between">
                            <FileText className="h-6 w-6 text-red-500" />
                        </div>
                        <h4 className="mb-1 font-semibold text-foreground">
                            Medical Records
                        </h4>
                        <p className="text-sm text-muted-foreground">
                            Complete history of vaccines and treatments
                        </p>
                        <p className="mt-2 text-xs text-red-500">List</p>
                    </div>
                </Link>
            </div>

            <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm text-blue-800">
                    <strong>Tip:</strong> You can download individual animal
                    records from the animal details page.
                </p>
            </div>
        </div>
    );
}
