import { useState } from 'react';
import { Users, Plus, Check, X, Edit2, Trash2, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { LoadingSpinner, CardSkeleton } from '@/components/ui/loading';
import { useP2P } from '@/hooks/useP2P';
import { useAllSummaries } from '@/hooks/useMonthlySummary';
import { useToast } from '@/contexts/ToastContext';
import { formatCurrency, formatDate, getMonthYear } from '@/lib/utils';
import { cn } from '@/lib/utils';

const entrySchema = z.object({
    name: z.string().min(1, 'Name is required'),
    amount: z.string().transform((val) => parseFloat(val)).refine(val => val > 0, 'Amount must be positive'),
    date: z.string().min(1, 'Date is required'),
    type: z.enum(['they_owe_me', 'i_owe_them']),
    note: z.string().optional(),
});

export default function P2P() {
    const [currentMonth, setCurrentMonth] = useState(getMonthYear(new Date()));
    const { availableMonths } = useAllSummaries();
    const {
        entries,
        netBalance,
        loading,
        addEntry,
        updateEntry,
        deleteEntry,
        toggleSettled,
        getPersonSummary
    } = useP2P(currentMonth);
    const { toast } = useToast();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm({
        resolver: zodResolver(entrySchema),
        defaultValues: {
            name: '',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            type: 'they_owe_me',
            note: '',
        },
    });

    const openAddDialog = () => {
        setEditingEntry(null);
        form.reset({
            name: '',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            type: 'they_owe_me',
            note: '',
        });
        setIsDialogOpen(true);
    };

    const openEditDialog = (entry) => {
        setEditingEntry(entry);
        form.reset({
            name: entry.name,
            amount: entry.amount.toString(),
            date: entry.date,
            type: entry.type,
            note: entry.note || '',
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = async (data) => {
        setIsSaving(true);
        try {
            if (editingEntry) {
                await updateEntry(editingEntry.id, data);
                toast.success('Entry updated successfully');
            } else {
                await addEntry(data);
                toast.success('Entry added successfully');
            }
            setIsDialogOpen(false);
        } catch (err) {
            toast.error('Failed to save entry');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteEntry(id);
            toast.success('Entry deleted');
            setDeleteConfirm(null);
        } catch (err) {
            toast.error('Failed to delete entry');
        }
    };

    const handleToggleSettled = async (id) => {
        try {
            await toggleSettled(id);
            toast.success('Entry updated');
        } catch (err) {
            toast.error('Failed to update entry');
        }
    };

    const personSummary = getPersonSummary();

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">P2P Tracking</h1>
                    <MonthSelector currentMonth={currentMonth} onChange={setCurrentMonth} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">P2P Tracking</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Track money lent to or borrowed from people
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <MonthSelector
                        currentMonth={currentMonth}
                        onChange={setCurrentMonth}
                        availableMonths={availableMonths}
                    />
                    <Button onClick={openAddDialog}>
                        <Plus className="h-4 w-4" />
                        Add Entry
                    </Button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">They Owe Me</p>
                        <p className="text-2xl font-bold font-mono text-green-600 dark:text-green-400">
                            {formatCurrency(
                                entries.filter(e => e.type === 'they_owe_me' && !e.settled)
                                    .reduce((sum, e) => sum + e.amount, 0)
                            )}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">I Owe Them</p>
                        <p className="text-2xl font-bold font-mono text-red-600 dark:text-red-400">
                            {formatCurrency(
                                entries.filter(e => e.type === 'i_owe_them' && !e.settled)
                                    .reduce((sum, e) => sum + e.amount, 0)
                            )}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Net Balance</p>
                        <p className={cn(
                            'text-2xl font-bold font-mono',
                            netBalance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                        )}>
                            {netBalance >= 0 ? '+' : ''}{formatCurrency(netBalance)}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Per-Person Summary */}
            {Object.keys(personSummary).length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-sage-500" />
                            Balance by Person
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {Object.entries(personSummary).map(([name, data]) => (
                                <div key={name} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                                    <p className="font-medium text-gray-900 dark:text-gray-100 mb-2">{name}</p>
                                    <p className={cn(
                                        'text-lg font-mono font-semibold',
                                        data.net >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                    )}>
                                        {data.net >= 0 ? '+' : ''}{formatCurrency(data.net)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Entries List */}
            {entries.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="No P2P entries"
                    description="Add entries to track money you've lent or borrowed."
                    actionLabel="Add Entry"
                    onAction={openAddDialog}
                />
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>Entries</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {entries.map((entry) => (
                                <div
                                    key={entry.id}
                                    className={cn(
                                        'flex items-center gap-4 p-4 rounded-lg border transition-colors',
                                        entry.settled
                                            ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 opacity-60'
                                            : 'border-gray-200 dark:border-gray-700'
                                    )}
                                >
                                    <div className={cn(
                                        'flex items-center justify-center h-10 w-10 rounded-full',
                                        entry.type === 'they_owe_me'
                                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                            : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                    )}>
                                        {entry.type === 'they_owe_me' ? (
                                            <ArrowDownLeft className="h-5 w-5" />
                                        ) : (
                                            <ArrowUpRight className="h-5 w-5" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-900 dark:text-gray-100">
                                                {entry.name}
                                            </span>
                                            {entry.settled && (
                                                <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                                                    Settled
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                            <span>{formatDate(entry.date)}</span>
                                            {entry.note && (
                                                <>
                                                    <span>•</span>
                                                    <span className="truncate">{entry.note}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <span className={cn(
                                        'font-mono font-medium',
                                        entry.type === 'they_owe_me'
                                            ? 'text-green-600 dark:text-green-400'
                                            : 'text-red-600 dark:text-red-400'
                                    )}>
                                        {entry.type === 'they_owe_me' ? '+' : '-'}
                                        {formatCurrency(entry.amount)}
                                    </span>

                                    <div className="flex items-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className={cn(
                                                'h-8 w-8',
                                                entry.settled && 'text-green-500'
                                            )}
                                            onClick={() => handleToggleSettled(entry.id)}
                                            title={entry.settled ? 'Mark as unsettled' : 'Mark as settled'}
                                        >
                                            <Check className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => openEditDialog(entry)}
                                        >
                                            <Edit2 className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-red-500 hover:text-red-600"
                                            onClick={() => setDeleteConfirm(entry)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Add/Edit Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editingEntry ? 'Edit Entry' : 'Add Entry'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingEntry ? 'Update the entry details.' : 'Add a new P2P money entry.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 py-4">
                        {/* Type Selection */}
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => form.setValue('type', 'they_owe_me')}
                                className={cn(
                                    'p-4 rounded-lg border-2 text-left transition-colors',
                                    form.watch('type') === 'they_owe_me'
                                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                        : 'border-gray-200 dark:border-gray-700'
                                )}
                            >
                                <ArrowDownLeft className="h-5 w-5 text-green-500 mb-2" />
                                <p className="font-medium text-sm">They owe me</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => form.setValue('type', 'i_owe_them')}
                                className={cn(
                                    'p-4 rounded-lg border-2 text-left transition-colors',
                                    form.watch('type') === 'i_owe_them'
                                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                                        : 'border-gray-200 dark:border-gray-700'
                                )}
                            >
                                <ArrowUpRight className="h-5 w-5 text-red-500 mb-2" />
                                <p className="font-medium text-sm">I owe them</p>
                            </button>
                        </div>

                        {/* Name */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Person Name</Label>
                            <Input
                                id="name"
                                {...form.register('name')}
                                placeholder="Enter name"
                            />
                            {form.formState.errors.name && (
                                <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                            )}
                        </div>

                        {/* Amount */}
                        <div className="space-y-2">
                            <Label htmlFor="amount">Amount (₹)</Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                {...form.register('amount')}
                                placeholder="Enter amount"
                            />
                            {form.formState.errors.amount && (
                                <p className="text-sm text-red-500">{form.formState.errors.amount.message}</p>
                            )}
                        </div>

                        {/* Date */}
                        <div className="space-y-2">
                            <Label htmlFor="date">Date</Label>
                            <Input
                                id="date"
                                type="date"
                                {...form.register('date')}
                            />
                            {form.formState.errors.date && (
                                <p className="text-sm text-red-500">{form.formState.errors.date.message}</p>
                            )}
                        </div>

                        {/* Note */}
                        <div className="space-y-2">
                            <Label htmlFor="note">Note (optional)</Label>
                            <Input
                                id="note"
                                {...form.register('note')}
                                placeholder="Add a note"
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving ? (
                                    <>
                                        <LoadingSpinner size="sm" className="text-white" />
                                        Saving...
                                    </>
                                ) : (
                                    editingEntry ? 'Update' : 'Add Entry'
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Delete Entry</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this entry? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={() => handleDelete(deleteConfirm?.id)}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
