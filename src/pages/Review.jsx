import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Check,
    X,
    Trash2,
    Search,
    ChevronDown,
    Save,
    ArrowLeft,
    AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { EmptyState } from '@/components/EmptyState';
import { LoadingSpinner } from '@/components/ui/loading';
import { useCategories } from '@/hooks/useCategories';
import { useMonthlySummary } from '@/hooks/useMonthlySummary';
import { useToast } from '@/contexts/ToastContext';
import { formatCurrency, formatDate, getMonthYearDisplay } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default function Review() {
    const { monthYear } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { categories } = useCategories();
    const { saveSummary } = useMonthlySummary(monthYear);

    // Load transactions from localStorage (set by Upload page)
    const [transactions, setTransactions] = useState(() => {
        const stored = localStorage.getItem('pendingTransactions');
        return stored ? JSON.parse(stored) : [];
    });

    const [selectedIds, setSelectedIds] = useState(new Set());
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryAssignments, setCategoryAssignments] = useState({});
    const [confirmSave, setConfirmSave] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [bulkCategoryOpen, setBulkCategoryOpen] = useState(false);

    // Filter transactions based on search
    const filteredTransactions = useMemo(() => {
        if (!searchQuery) return transactions;
        const query = searchQuery.toLowerCase();
        return transactions.filter(t =>
            t.description.toLowerCase().includes(query) ||
            t.amount.toString().includes(query)
        );
    }, [transactions, searchQuery]);

    // Count uncategorized transactions
    const uncategorizedCount = transactions.filter(t => !categoryAssignments[t.id]).length;
    const allCategorized = uncategorizedCount === 0 && transactions.length > 0;

    // Handle checkbox changes
    const toggleSelect = (id) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === filteredTransactions.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredTransactions.map(t => t.id)));
        }
    };

    // Category assignment
    const assignCategory = (transactionId, categoryId) => {
        setCategoryAssignments(prev => ({
            ...prev,
            [transactionId]: categoryId,
        }));
    };

    const assignBulkCategory = (categoryId) => {
        const newAssignments = { ...categoryAssignments };
        selectedIds.forEach(id => {
            newAssignments[id] = categoryId;
        });
        setCategoryAssignments(newAssignments);
        setSelectedIds(new Set());
        setBulkCategoryOpen(false);
        toast.success(`Category assigned to ${selectedIds.size} transactions`);
    };

    // Delete transaction
    const deleteTransaction = (id) => {
        setTransactions(prev => prev.filter(t => t.id !== id));
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(id);
            return newSet;
        });
        const newAssignments = { ...categoryAssignments };
        delete newAssignments[id];
        setCategoryAssignments(newAssignments);
    };

    // Save aggregated data
    const handleSave = async () => {
        if (!allCategorized) {
            toast.error('Please categorize all transactions before saving');
            return;
        }

        setIsSaving(true);
        try {
            // Calculate aggregates
            let totalIncome = 0;
            let totalExpenses = 0;
            const categoryTotals = {};

            transactions.forEach(t => {
                const categoryId = categoryAssignments[t.id];
                if (t.type === 'credit') {
                    totalIncome += t.amount;
                } else {
                    totalExpenses += t.amount;
                    categoryTotals[categoryId] = (categoryTotals[categoryId] || 0) + t.amount;
                }
            });

            // Calculate top expenses
            const topExpenses = Object.entries(categoryTotals)
                .map(([categoryId, amount]) => {
                    const category = categories.find(c => c.id === categoryId);
                    return {
                        categoryId,
                        categoryName: category?.name || 'Unknown',
                        amount,
                        percentage: (amount / totalExpenses) * 100,
                    };
                })
                .sort((a, b) => b.amount - a.amount)
                .slice(0, 5);

            // Save to Firestore
            await saveSummary({
                income: totalIncome,
                expenses: totalExpenses,
                manualAdjustments: 0,
                netExpenses: totalExpenses,
                savings: totalIncome - totalExpenses,
                categories: categoryTotals,
                topExpenses,
            });

            // Clear localStorage
            localStorage.removeItem('pendingTransactions');

            toast.success('Data saved successfully!');
            navigate('/dashboard');
        } catch (err) {
            toast.error('Failed to save data');
        } finally {
            setIsSaving(false);
            setConfirmSave(false);
        }
    };

    if (transactions.length === 0) {
        return (
            <div className="space-y-8">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={() => navigate('/upload')}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        Review Transactions
                    </h1>
                </div>

                <EmptyState
                    icon={AlertCircle}
                    title="No transactions to review"
                    description="Upload a bank statement first to review and categorize transactions."
                    actionLabel="Upload Statement"
                    onAction={() => navigate('/upload')}
                />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={() => navigate('/upload')}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                            Review Transactions
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400">
                            {getMonthYearDisplay(monthYear)} • {transactions.length} transactions
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {uncategorizedCount > 0 && (
                        <span className="text-sm text-amber-600 dark:text-amber-400">
                            {uncategorizedCount} uncategorized
                        </span>
                    )}
                    <Button
                        onClick={() => setConfirmSave(true)}
                        disabled={!allCategorized}
                    >
                        <Save className="h-4 w-4" />
                        Save Data
                    </Button>
                </div>
            </div>

            {/* Search and Bulk Actions */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search transactions..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        {selectedIds.size > 0 && (
                            <Button
                                variant="outline"
                                onClick={() => setBulkCategoryOpen(true)}
                            >
                                Assign Category ({selectedIds.size})
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Transactions Table */}
            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                    <th className="p-4 text-left">
                                        <Checkbox
                                            checked={selectedIds.size === filteredTransactions.length && filteredTransactions.length > 0}
                                            onCheckedChange={toggleSelectAll}
                                        />
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Description
                                    </th>
                                    <th className="p-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Amount
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Category
                                    </th>
                                    <th className="p-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTransactions.map((transaction) => {
                                    const isSelected = selectedIds.has(transaction.id);
                                    const assignedCategory = categories.find(c => c.id === categoryAssignments[transaction.id]);
                                    const isUncategorized = !assignedCategory && transaction.type === 'debit';

                                    return (
                                        <tr
                                            key={transaction.id}
                                            className={cn(
                                                'border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50',
                                                isUncategorized && 'bg-amber-50/50 dark:bg-amber-900/10'
                                            )}
                                        >
                                            <td className="p-4">
                                                <Checkbox
                                                    checked={isSelected}
                                                    onCheckedChange={() => toggleSelect(transaction.id)}
                                                />
                                            </td>
                                            <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                                                {formatDate(transaction.date)}
                                            </td>
                                            <td className="p-4">
                                                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {transaction.description}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right">
                                                <span className={cn(
                                                    'font-mono font-medium text-sm',
                                                    transaction.type === 'credit'
                                                        ? 'text-green-600 dark:text-green-400'
                                                        : 'text-red-600 dark:text-red-400'
                                                )}>
                                                    {transaction.type === 'credit' ? '+' : '-'}
                                                    {formatCurrency(transaction.amount)}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                {transaction.type === 'credit' ? (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                                                        💰 Income
                                                    </span>
                                                ) : (
                                                    <Select
                                                        value={categoryAssignments[transaction.id] || ''}
                                                        onValueChange={(value) => assignCategory(transaction.id, value)}
                                                    >
                                                        <SelectTrigger className={cn(
                                                            'w-48',
                                                            isUncategorized && 'border-amber-400'
                                                        )}>
                                                            <SelectValue placeholder="Select category">
                                                                {assignedCategory && (
                                                                    <span className="flex items-center gap-2">
                                                                        <span>{assignedCategory.icon}</span>
                                                                        <span>{assignedCategory.name}</span>
                                                                    </span>
                                                                )}
                                                            </SelectValue>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {categories.filter(c => c.id !== 'income').map((category) => (
                                                                <SelectItem key={category.id} value={category.id}>
                                                                    <span className="flex items-center gap-2">
                                                                        <span>{category.icon}</span>
                                                                        <span>{category.name}</span>
                                                                    </span>
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            </td>
                                            <td className="p-4 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-red-500 hover:text-red-600"
                                                    onClick={() => deleteTransaction(transaction.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* Bulk Category Dialog */}
            <Dialog open={bulkCategoryOpen} onOpenChange={setBulkCategoryOpen}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Assign Category</DialogTitle>
                        <DialogDescription>
                            Select a category for {selectedIds.size} selected transactions
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-2 py-4 max-h-60 overflow-y-auto">
                        {categories.filter(c => c.id !== 'income').map((category) => (
                            <button
                                key={category.id}
                                onClick={() => assignBulkCategory(category.id)}
                                className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                            >
                                <span className="text-xl">{category.icon}</span>
                                <span className="text-sm font-medium truncate">{category.name}</span>
                            </button>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Save Confirmation Dialog */}
            <Dialog open={confirmSave} onOpenChange={setConfirmSave}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Save Monthly Data</DialogTitle>
                        <DialogDescription>
                            Only aggregated category totals will be saved. Raw transaction data will be discarded and cannot be recovered.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmSave(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving ? (
                                <>
                                    <LoadingSpinner size="sm" className="text-white" />
                                    Saving...
                                </>
                            ) : (
                                'Save & Continue'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
