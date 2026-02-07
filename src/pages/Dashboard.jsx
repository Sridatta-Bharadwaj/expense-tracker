import { useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, CreditCard, PiggyBank, Receipt } from 'lucide-react';
import { SummaryCard } from '@/components/SummaryCard';
import { MonthSelector } from '@/components/MonthSelector';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMonthlySummary, useAllSummaries } from '@/hooks/useMonthlySummary';
import { useCategories } from '@/hooks/useCategories';
import { formatCurrency, getMonthYear } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const navigate = useNavigate();
    const [currentMonth, setCurrentMonth] = useState(getMonthYear(new Date()));
    const { summary, changes, loading } = useMonthlySummary(currentMonth);
    const { availableMonths } = useAllSummaries();
    const { categories, getCategoryById } = useCategories();

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
                    <MonthSelector currentMonth={currentMonth} onChange={setCurrentMonth} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <SummaryCard key={i} loading />
                    ))}
                </div>
            </div>
        );
    }

    if (!summary) {
        return (
            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
                    <MonthSelector
                        currentMonth={currentMonth}
                        onChange={setCurrentMonth}
                        availableMonths={availableMonths}
                    />
                </div>

                <EmptyState
                    icon={Receipt}
                    title="No data for this month"
                    description="Upload a bank statement to start tracking your expenses for this month."
                    actionLabel="Upload Statement"
                    onAction={() => navigate('/upload')}
                />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
                <MonthSelector
                    currentMonth={currentMonth}
                    onChange={setCurrentMonth}
                    availableMonths={availableMonths}
                />
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <SummaryCard
                    title="Total Income"
                    value={summary.income}
                    change={changes.income}
                    changeLabel="vs last month"
                    icon={Wallet}
                    type="income"
                />

                <SummaryCard
                    title="Total Expenses"
                    value={summary.expenses}
                    change={changes.expenses}
                    changeLabel="vs last month"
                    icon={CreditCard}
                    type="expense"
                />

                <SummaryCard
                    title="Net Expenses"
                    value={summary.netExpenses}
                    icon={Receipt}
                    type="expense"
                />

                <SummaryCard
                    title="Savings"
                    value={summary.savings}
                    change={changes.savings}
                    changeLabel="vs last month"
                    icon={PiggyBank}
                    type="savings"
                />
            </div>

            {/* Top Expenses */}
            {summary.topExpenses && summary.topExpenses.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-sage-500" />
                            Top Expense Categories
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {summary.topExpenses.map((expense, index) => {
                                const category = getCategoryById(expense.categoryId);
                                return (
                                    <div key={expense.categoryId} className="flex items-center gap-4">
                                        <span className="text-2xl w-8 text-center">
                                            {category?.icon || '📊'}
                                        </span>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-medium text-gray-900 dark:text-gray-100 truncate">
                                                    {expense.categoryName}
                                                </span>
                                                <span className="font-mono font-medium text-gray-900 dark:text-gray-100 ml-2">
                                                    {formatCurrency(expense.amount)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full transition-all duration-500"
                                                        style={{
                                                            width: `${expense.percentage}%`,
                                                            backgroundColor: category?.color || '#8B9D83',
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-sm text-gray-500 dark:text-gray-400 w-12 text-right">
                                                    {expense.percentage.toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                    onClick={() => navigate('/upload')}
                    className="p-6 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-sage-400 dark:hover:border-sage-400 hover:bg-sage-50 dark:hover:bg-sage-900/20 transition-all text-left group"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-sage-100 dark:bg-sage-900/30 text-sage-600 dark:text-sage-400 group-hover:bg-sage-200 dark:group-hover:bg-sage-900/50 transition-colors">
                            <TrendingUp className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Upload Statement</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Add new bank statement</p>
                        </div>
                    </div>
                </button>

                <button
                    onClick={() => navigate('/analytics')}
                    className="p-6 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-slate-blue dark:hover:border-slate-blue hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all text-left group"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-slate-blue group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
                            <TrendingDown className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">View Analytics</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Charts and insights</p>
                        </div>
                    </div>
                </button>

                <button
                    onClick={() => navigate('/p2p')}
                    className="p-6 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-sand dark:hover:border-sand hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all text-left group"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-sand-dark group-hover:bg-amber-200 dark:group-hover:bg-amber-900/50 transition-colors">
                            <Wallet className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">P2P Tracking</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Money lent/borrowed</p>
                        </div>
                    </div>
                </button>
            </div>
        </div>
    );
}
