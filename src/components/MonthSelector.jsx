import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    getMonthYearDisplay,
    getPreviousMonth,
    getNextMonth,
    getMonthYear
} from '@/lib/utils';

export function MonthSelector({
    currentMonth,
    onChange,
    availableMonths = [],
    minMonth,
    maxMonth = getMonthYear(new Date()),
}) {
    const displayValue = getMonthYearDisplay(currentMonth);
    const canGoPrev = !minMonth || currentMonth > minMonth;
    const canGoNext = currentMonth < maxMonth;

    const handlePrevious = () => {
        if (canGoPrev) {
            onChange(getPreviousMonth(currentMonth));
        }
    };

    const handleNext = () => {
        if (canGoNext) {
            onChange(getNextMonth(currentMonth));
        }
    };

    // If we have available months, use select dropdown
    if (availableMonths.length > 0) {
        return (
            <div className="flex items-center gap-2">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handlePrevious}
                    disabled={!canGoPrev}
                    className="h-8 w-8"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                <Select value={currentMonth} onValueChange={onChange}>
                    <SelectTrigger className="w-[180px]">
                        <Calendar className="h-4 w-4 mr-2" />
                        <SelectValue>{displayValue}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {availableMonths.map((month) => (
                            <SelectItem key={month} value={month}>
                                {getMonthYearDisplay(month)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleNext}
                    disabled={!canGoNext}
                    className="h-8 w-8"
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        );
    }

    // Simple navigation without dropdown
    return (
        <div className="flex items-center gap-2">
            <Button
                variant="ghost"
                size="icon"
                onClick={handlePrevious}
                disabled={!canGoPrev}
                className="h-8 w-8"
            >
                <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 min-w-[160px] justify-center">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span className="font-medium">{displayValue}</span>
            </div>

            <Button
                variant="ghost"
                size="icon"
                onClick={handleNext}
                disabled={!canGoNext}
                className="h-8 w-8"
            >
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    );
}
