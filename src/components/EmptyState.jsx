import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
    className,
}) {
    return (
        <div className={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
            {Icon && (
                <div className="mb-4 rounded-full bg-gray-100 dark:bg-gray-800 p-6">
                    <Icon className="h-12 w-12 text-gray-400 dark:text-gray-500" />
                </div>
            )}

            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                {title}
            </h3>

            {description && (
                <p className="mb-6 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            )}

            {actionLabel && onAction && (
                <Button onClick={onAction}>
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
