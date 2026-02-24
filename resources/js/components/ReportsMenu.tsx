import { Link } from '@inertiajs/react';
import { FileText, Download } from 'lucide-react';
import React from 'react';

export default function ReportsMenu() {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-foreground mb-4">📋 Available Reports</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Cost Report */}
                <a href="/reports/feed-costs" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-start justify-between mb-3">
                            <FileText className="w-6 h-6 text-orange-600" />
                            <Download className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <h4 className="font-semibold text-foreground mb-1">Cost Report</h4>
                        <p className="text-sm text-muted-foreground">
                            Detailed analysis of feed expenses by animal
                        </p>
                        <p className="text-xs text-orange-600 mt-2">📄 PDF</p>
                    </div>
                </a>

                {/* Health Inventory */}
                <a href="/reports/health-inventory" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-start justify-between mb-3">
                            <FileText className="w-6 h-6 text-red-600" />
                            <Download className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <h4 className="font-semibold text-foreground mb-1">Health Inventory</h4>
                        <p className="text-sm text-muted-foreground">
                            Vaccine control and pending boosters
                        </p>
                        <p className="text-xs text-red-600 mt-2">📄 PDF</p>
                    </div>
                </a>

                {/* Export Animals */}
                <a href="/animals/export" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-start justify-between mb-3">
                            <FileText className="w-6 h-6 text-green-600" />
                            <Download className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <h4 className="font-semibold text-foreground mb-1">Export Inventory</h4>
                        <p className="text-sm text-muted-foreground">
                            Complete download of animals in Excel format
                        </p>
                        <p className="text-xs text-green-600 mt-2">📊 XLSX</p>
                    </div>
                </a>

                {/* User Manager */}
                <Link href="/users">
                    <div className="p-4 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-start justify-between mb-3">
                            <FileText className="w-6 h-6 text-blue-600" />
                        </div>
                        <h4 className="font-semibold text-foreground mb-1">User Management</h4>
                        <p className="text-sm text-muted-foreground">
                            Manage users, roles and online status
                        </p>
                        <p className="text-xs text-blue-600 mt-2">👥 Panel</p>
                    </div>
                </Link>

                {/* Animals */}
                <Link href="/animals">
                    <div className="p-4 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-start justify-between mb-3">
                            <FileText className="w-6 h-6 text-purple-600" />
                        </div>
                        <h4 className="font-semibold text-foreground mb-1">Animal Inventory</h4>
                        <p className="text-sm text-muted-foreground">
                            View complete table and create individual records
                        </p>
                        <p className="text-xs text-purple-600 mt-2">🐄 List</p>
                    </div>
                </Link>

                {/* Health Records */}
                <Link href="/health-records">
                    <div className="p-4 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-start justify-between mb-3">
                            <FileText className="w-6 h-6 text-red-500" />
                        </div>
                        <h4 className="font-semibold text-foreground mb-1">Medical Records</h4>
                        <p className="text-sm text-muted-foreground">
                            Complete history of vaccines and treatments
                        </p>
                        <p className="text-xs text-red-500 mt-2">💊 List</p>
                    </div>
                </Link>
            </div>

            <div className="mt-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-sm text-blue-800">
                    <strong>💡 Tip:</strong> You can download individual animal records from the animal details page.
                </p>
            </div>
        </div>
    );
}
