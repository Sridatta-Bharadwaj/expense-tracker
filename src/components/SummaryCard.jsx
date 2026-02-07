import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function SummaryCard({
    title,
    value,
    change,
    changeLabel,
    icon: Icon,
    type = 'default', // 'income', 'expense', 'savings'
    loading = false,
}) {
    const isPositive = change > 0;
    const isNegative = change < 0;

    // For expenses, positive change is bad, negative is good
    const isGood = type === 'expense' ? isNegative : isPositive;
    const isBad = type === 'expense' ? isPositive : isNegative;

    const iconColors = {
        income: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
        expense: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
        savings: 'bg-sage-100 text-sage-600 dark:bg-sage-900/30 dark:text-sage-400',
        default: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    };

    if (loading) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="animate-pulse space-y-3">
                        <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
                        <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
                        <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {title}
                        </p>
                        <p className="text-2xl font-bold font-mono tracking-tight text-gray-900 dark:text-gray-100">
                            {typeof value === 'number' ? formatCurrency(value) : value}
                        </p>

                        {change !== undefined && (
                            <div className="flex items-center gap-1">
                                {isPositive && (
                                    <TrendingUp className={cn('h-4 w-4', isGood ? 'text-green-500' : 'text-red-500')} />
                                )}
                                {isNegative && (
                                    <TrendingDown className={cn('h-4 w-4', isGood ? 'text-green-500' : 'text-red-500')} />
                                )}
                                {change === 0 && (
                                    <Minus className="h-4 w-4 text-gray-400" />
                                )}
                                <span className={cn(
                                    'text-sm font-medium',
                                    isGood && 'text-green-600 dark:text-green-400',
                                    isBad && 'text-red-600 dark:text-red-400',
                                    change === 0 && 'text-gray-500'
                                )}>
                                    {formatPercentage(change)}
                                </span>
                                {changeLabel && (
                                    <span className="text-sm text-gray-400 dark:text-gray-500">
                                        {changeLabel}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {Icon && (
                        <div className={cn('rounded-xl p-3', iconColors[type])}>
                            <Icon className="h-6 w-6" />
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
