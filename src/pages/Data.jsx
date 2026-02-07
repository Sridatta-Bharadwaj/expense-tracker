import { useState } from 'react';
import { Database, Download, Trash2, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { doc, deleteDoc, collection, getDocs } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { MonthSelector } from '@/components/MonthSelector';
import { EmptyState } from '@/components/EmptyState';
import { CardSkeleton, LoadingSpinner } from '@/components/ui/loading';
import { useAllSummaries } from '@/hooks/useMonthlySummary';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { db, USE_MOCK } from '@/lib/firebase';
import {
    formatCurrency,
    getMonthYearDisplay,
    downloadFile,
    convertToCSV
} from '@/lib/utils';

export default function DataManagement() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { toast } = useToast();
    const { summaries, availableMonths, loading, refetch } = useAllSummaries();

    const [selectedMonth, setSelectedMonth] = useState('');
    const [exportFormat, setExportFormat] = useState('json');
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        if (!selectedMonth) {
            toast.error('Please select a month to export');
            return;
        }

        setIsExporting(true);
        try {
            const monthData = summaries.find(s => s.month === selectedMonth);

            if (!monthData) {
                toast.error('No data found for selected month');
                return;
            }

            const filename = `expense-data-${selectedMonth}`;

            if (exportFormat === 'json') {
                downloadFile(monthData, `${filename}.json`);
            } else {
                // Convert to CSV format
                const categoryRows = Object.entries(monthData.categories || {}).map(([cat, amount]) => ({
                    category: cat,
                    amount,
                }));

                const csvData = {
                    summary: {
                        month: monthData.month,
                        income: monthData.income,
                        expenses: monthData.expenses,
                        savings: monthData.savings,
                    },
                    categories: categoryRows,
                };

                const csv = convertToCSV([
                    { field: 'Month', value: monthData.month },
                    { field: 'Income', value: monthData.income },
                    { field: 'Expenses', value: monthData.expenses },
                    { field: 'Savings', value: monthData.savings },
                    { field: '', value: '' },
                    { field: 'Category', value: 'Amount' },
                    ...categoryRows.map(r => ({ field: r.category, value: r.amount })),
                ]);

                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${filename}.csv`;
                a.click();
                URL.revokeObjectURL(url);
            }

            toast.success('Data exported successfully');
        } catch (err) {
            toast.error('Failed to export data');
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportAll = async () => {
        setIsExporting(true);
        try {
            const filename = `expense-tracker-all-data`;
            downloadFile({ summaries, exportedAt: new Date().toISOString() }, `${filename}.json`);
            toast.success('All data exported successfully');
        } catch (err) {
            toast.error('Failed to export data');
        } finally {
            setIsExporting(false);
        }
    };

    const handleDelete = async (month) => {
        if (!user) return;

        setIsDeleting(true);
        try {
            if (!USE_MOCK) {
                // Delete from Firestore
                const summaryRef = doc(db, `users/${user.uid}/monthly_summaries/${month}`);
                await deleteDoc(summaryRef);

                // Also delete P2P data for that month
                const p2pRef = doc(db, `users/${user.uid}/person_to_person/${month}`);
                await deleteDoc(p2pRef);
            }

            toast.success('Data deleted successfully');
            setDeleteConfirm(null);
            refetch();
        } catch (err) {
            toast.error('Failed to delete data');
        } finally {
            setIsDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Data Management</h1>
                </div>
                <div className="grid grid-cols-1 gap-6">
                    {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    if (summaries.length === 0) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Data Management</h1>
                </div>
                <EmptyState
                    icon={Database}
                    title="No data yet"
                    description="Upload some bank statements first to manage your data."
                    actionLabel="Upload Statement"
                    onAction={() => navigate('/upload')}
                />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-3xl">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Data Management</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Export or delete your expense data
                </p>
            </div>

            {/* Export Data */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Download className="h-5 w-5 text-sage-500" />
                        Export Data
                    </CardTitle>
                    <CardDescription>
                        Download your expense data in JSON or CSV format
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <label className="text-sm font-medium mb-2 block">Select Month</label>
                            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a month" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableMonths.map((month) => (
                                        <SelectItem key={month} value={month}>
                                            {getMonthYearDisplay(month)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="sm:w-32">
                            <label className="text-sm font-medium mb-2 block">Format</label>
                            <Select value={exportFormat} onValueChange={setExportFormat}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="json">JSON</SelectItem>
                                    <SelectItem value="csv">CSV</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Button onClick={handleExport} disabled={!selectedMonth || isExporting}>
                            {isExporting ? (
                                <>
                                    <LoadingSpinner size="sm" className="text-white" />
                                    Exporting...
                                </>
                            ) : (
                                <>
                                    <Download className="h-4 w-4" />
                                    Export Month
                                </>
                            )}
                        </Button>
                        <Button variant="outline" onClick={handleExportAll} disabled={isExporting}>
                            Export All Data
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Stored Data Overview */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Database className="h-5 w-5 text-sage-500" />
                        Stored Data
                    </CardTitle>
                    <CardDescription>
                        {summaries.length} month{summaries.length !== 1 ? 's' : ''} of data stored
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {summaries.map((summary) => (
                            <div
                                key={summary.month}
                                className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700"
                            >
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-gray-100">
                                        {getMonthYearDisplay(summary.month)}
                                    </p>
                                    <div className="flex gap-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        <span>Income: {formatCurrency(summary.income)}</span>
                                        <span>Expenses: {formatCurrency(summary.expenses)}</span>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-red-500 hover:text-red-600"
                                    onClick={() => setDeleteConfirm(summary)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Privacy Notice */}
            <Card>
                <CardContent className="py-6">
                    <div className="flex gap-4">
                        <div className="flex-shrink-0">
                            <div className="h-10 w-10 rounded-full bg-sage-100 dark:bg-sage-900/30 flex items-center justify-center">
                                <Database className="h-5 w-5 text-sage-600 dark:text-sage-400" />
                            </div>
                        </div>
                        <div>
                            <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
                                Privacy First
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Only aggregated monthly summaries are stored. Your raw transaction data
                                and original PDF files are never saved. Each upload is processed in memory
                                and discarded immediately after categorization.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Delete Confirmation */}
            <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <AlertTriangle className="h-5 w-5" />
                            Delete Data
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete all data for{' '}
                            <strong>{deleteConfirm && getMonthYearDisplay(deleteConfirm.month)}</strong>?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => handleDelete(deleteConfirm?.month)}
                            disabled={isDeleting}
                        >
                            {isDeleting ? (
                                <>
                                    <LoadingSpinner size="sm" className="text-white" />
                                    Deleting...
                                </>
                            ) : (
                                'Delete'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
