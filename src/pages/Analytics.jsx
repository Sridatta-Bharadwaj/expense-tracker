import { useState, useMemo } from 'react';
import {
    PieChart, Pie, Cell, ResponsiveContainer,
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    BarChart, Bar, ReferenceLine
} from 'recharts';
import { BarChart3, Download, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MonthSelector } from '@/components/MonthSelector';
import { EmptyState } from '@/components/EmptyState';
import { CardSkeleton } from '@/components/ui/loading';
import { useMonthlySummary, useAllSummaries } from '@/hooks/useMonthlySummary';
import { useCategories } from '@/hooks/useCategories';
import {
    formatCurrency,
    getMonthYear,
    getMonthYearShort,
    getLastNMonths,
    downloadFile,
    convertToCSV
} from '@/lib/utils';

export default function Analytics() {
    const [currentMonth, setCurrentMonth] = useState(getMonthYear(new Date()));
    const { summary, loading: summaryLoading } = useMonthlySummary(currentMonth);
    const { summaries, availableMonths, loading: summariesLoading } = useAllSummaries();
    const { categories, getCategoryById } = useCategories();

    const loading = summaryLoading || summariesLoading;

    // Prepare data for charts
    const categoryData = useMemo(() => {
        if (!summary?.categories) return [];

        return Object.entries(summary.categories)
            .map(([categoryId, amount]) => {
                const category = getCategoryById(categoryId);
                return {
                    name: category?.name || 'Unknown',
                    value: amount,
                    color: category?.color || '#A3A8A3',
                    icon: category?.icon || '📊',
                };
            })
            .filter(item => item.value > 0)
            .sort((a, b) => b.value - a.value);
    }, [summary, getCategoryById]);

    const trendData = useMemo(() => {
        const months = getLastNMonths(6);
        return months.map(month => {
            const data = summaries.find(s => s.month === month);
            return {
                month: getMonthYearShort(month),
                income: data?.income || 0,
                expenses: data?.expenses || 0,
                savings: data?.savings || 0,
            };
        });
    }, [summaries]);

    const totalExpenses = categoryData.reduce((sum, item) => sum + item.value, 0);

    const handleExport = () => {
        const exportData = {
            month: currentMonth,
            summary: summary,
            categories: categoryData,
            trends: trendData,
        };
        downloadFile(exportData, `expense-analytics-${currentMonth}.json`);
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics</h1>
                    <MonthSelector currentMonth={currentMonth} onChange={setCurrentMonth} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    if (!summary && summaries.length === 0) {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics</h1>
                </div>
                <EmptyState
                    icon={BarChart3}
                    title="No data to analyze"
                    description="Upload some bank statements first to see analytics and charts."
                    actionLabel="Upload Statement"
                    onAction={() => window.location.href = '/upload'}
                />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Visual insights into your spending
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <MonthSelector
                        currentMonth={currentMonth}
                        onChange={setCurrentMonth}
                        availableMonths={availableMonths}
                    />
                    <Button variant="outline" onClick={handleExport}>
                        <Download className="h-4 w-4" />
                        Export
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="breakdown" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="breakdown">Category Breakdown</TabsTrigger>
                    <TabsTrigger value="trends">Trends</TabsTrigger>
                    <TabsTrigger value="savings">Savings</TabsTrigger>
                </TabsList>

                {/* Category Breakdown Tab */}
                <TabsContent value="breakdown" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Doughnut Chart */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Expense Distribution</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {categoryData.length > 0 ? (
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={categoryData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={100}
                                                    paddingAngle={2}
                                                    dataKey="value"
                                                >
                                                    {categoryData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    formatter={(value) => formatCurrency(value)}
                                                    contentStyle={{
                                                        backgroundColor: 'var(--card)',
                                                        border: '1px solid var(--border)',
                                                        borderRadius: '8px',
                                                    }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="text-center mt-4">
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Expenses</p>
                                            <p className="text-2xl font-bold font-mono">{formatCurrency(totalExpenses)}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-80 flex items-center justify-center text-gray-500">
                                        No expense data available
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Category List */}
                        <Card>
                            <CardHeader>
                                <CardTitle>By Category</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4 max-h-80 overflow-y-auto">
                                    {categoryData.map((category, index) => {
                                        const percentage = (category.value / totalExpenses) * 100;
                                        return (
                                            <div key={index} className="flex items-center gap-3">
                                                <span className="text-xl w-8 text-center">{category.icon}</span>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="font-medium text-sm truncate">{category.name}</span>
                                                        <span className="font-mono text-sm">{formatCurrency(category.value)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full rounded-full transition-all"
                                                                style={{
                                                                    width: `${percentage}%`,
                                                                    backgroundColor: category.color,
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-xs text-gray-500 w-12 text-right">
                                                            {percentage.toFixed(1)}%
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Trends Tab */}
                <TabsContent value="trends" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5 text-sage-500" />
                                Income vs Expenses (6 Months)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={trendData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                                        <YAxis
                                            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                                            tick={{ fontSize: 12 }}
                                        />
                                        <Tooltip
                                            formatter={(value) => formatCurrency(value)}
                                            contentStyle={{
                                                backgroundColor: 'var(--card)',
                                                border: '1px solid var(--border)',
                                                borderRadius: '8px',
                                            }}
                                        />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="income"
                                            stroke="#22c55e"
                                            strokeWidth={2}
                                            dot={{ r: 4 }}
                                            name="Income"
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="expenses"
                                            stroke="#ef4444"
                                            strokeWidth={2}
                                            dot={{ r: 4 }}
                                            name="Expenses"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Savings Tab */}
                <TabsContent value="savings" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PiggyBank className="h-5 w-5 text-sage-500" />
                                Monthly Savings (6 Months)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={trendData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                                        <YAxis
                                            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                                            tick={{ fontSize: 12 }}
                                        />
                                        <Tooltip
                                            formatter={(value) => formatCurrency(value)}
                                            contentStyle={{
                                                backgroundColor: 'var(--card)',
                                                border: '1px solid var(--border)',
                                                borderRadius: '8px',
                                            }}
                                        />
                                        <ReferenceLine y={0} stroke="#888" />
                                        <Bar
                                            dataKey="savings"
                                            name="Savings"
                                            radius={[4, 4, 0, 0]}
                                        >
                                            {trendData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={entry.savings >= 0 ? '#22c55e' : '#ef4444'}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
