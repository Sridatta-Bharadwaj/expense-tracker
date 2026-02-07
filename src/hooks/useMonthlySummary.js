import { useState, useEffect, useCallback } from 'react';
import {
    doc,
    getDoc,
    setDoc,
    collection,
    getDocs,
    serverTimestamp
} from 'firebase/firestore';
import { db, USE_MOCK } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { getMonthYear, calculatePercentageChange } from '@/lib/utils';

// Mock data for development
const MOCK_SUMMARIES = {
    '2026-02': {
        income: 85000,
        expenses: 42500,
        manualAdjustments: -2000,
        netExpenses: 40500,
        savings: 44500,
        categories: {
            'food': 8500,
            'transport': 3200,
            'shopping': 12000,
            'utilities': 4500,
            'entertainment': 5200,
            'healthcare': 2100,
            'subscriptions': 1500,
            'others': 5500,
        },
        topExpenses: [
            { categoryId: 'shopping', categoryName: 'Shopping', amount: 12000, percentage: 28.2 },
            { categoryId: 'food', categoryName: 'Food & Dining', amount: 8500, percentage: 20.0 },
            { categoryId: 'entertainment', categoryName: 'Entertainment', amount: 5200, percentage: 12.2 },
            { categoryId: 'others', categoryName: 'Others', amount: 5500, percentage: 12.9 },
            { categoryId: 'utilities', categoryName: 'Utilities', amount: 4500, percentage: 10.6 },
        ],
        lastUpdated: new Date(),
    },
    '2026-01': {
        income: 80000,
        expenses: 45000,
        manualAdjustments: 1500,
        netExpenses: 46500,
        savings: 33500,
        categories: {
            'food': 9000,
            'transport': 4000,
            'shopping': 10000,
            'utilities': 4200,
            'entertainment': 6500,
            'healthcare': 3500,
            'subscriptions': 1500,
            'others': 6300,
        },
        topExpenses: [
            { categoryId: 'shopping', categoryName: 'Shopping', amount: 10000, percentage: 22.2 },
            { categoryId: 'food', categoryName: 'Food & Dining', amount: 9000, percentage: 20.0 },
            { categoryId: 'entertainment', categoryName: 'Entertainment', amount: 6500, percentage: 14.4 },
            { categoryId: 'others', categoryName: 'Others', amount: 6300, percentage: 14.0 },
            { categoryId: 'utilities', categoryName: 'Utilities', amount: 4200, percentage: 9.3 },
        ],
        lastUpdated: new Date(),
    },
    '2025-12': {
        income: 82000,
        expenses: 48000,
        manualAdjustments: 0,
        netExpenses: 48000,
        savings: 34000,
        categories: {
            'food': 10500,
            'transport': 3800,
            'shopping': 15000,
            'utilities': 4100,
            'entertainment': 4000,
            'travel': 5000,
            'subscriptions': 1500,
            'others': 4100,
        },
        topExpenses: [
            { categoryId: 'shopping', categoryName: 'Shopping', amount: 15000, percentage: 31.3 },
            { categoryId: 'food', categoryName: 'Food & Dining', amount: 10500, percentage: 21.9 },
            { categoryId: 'travel', categoryName: 'Travel', amount: 5000, percentage: 10.4 },
            { categoryId: 'entertainment', categoryName: 'Entertainment', amount: 4000, percentage: 8.3 },
            { categoryId: 'utilities', categoryName: 'Utilities', amount: 4100, percentage: 8.5 },
        ],
        lastUpdated: new Date(),
    },
};

export function useMonthlySummary(monthYear = getMonthYear(new Date())) {
    const { user } = useAuth();
    const [summary, setSummary] = useState(null);
    const [previousSummary, setPreviousSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchSummary = useCallback(async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (USE_MOCK) {
                // Use mock data
                const mockSummary = MOCK_SUMMARIES[monthYear] || null;
                setSummary(mockSummary);

                // Get previous month summary
                const [year, month] = monthYear.split('-').map(Number);
                const prevDate = new Date(year, month - 2, 1);
                const prevMonthYear = getMonthYear(prevDate);
                const mockPrevSummary = MOCK_SUMMARIES[prevMonthYear] || null;
                setPreviousSummary(mockPrevSummary);
            } else {
                // Fetch from Firestore
                const summaryRef = doc(db, `users/${user.uid}/monthly_summaries/${monthYear}`);
                const summarySnap = await getDoc(summaryRef);

                if (summarySnap.exists()) {
                    setSummary(summarySnap.data());
                } else {
                    setSummary(null);
                }

                // Fetch previous month
                const [year, month] = monthYear.split('-').map(Number);
                const prevDate = new Date(year, month - 2, 1);
                const prevMonthYear = getMonthYear(prevDate);
                const prevRef = doc(db, `users/${user.uid}/monthly_summaries/${prevMonthYear}`);
                const prevSnap = await getDoc(prevRef);

                if (prevSnap.exists()) {
                    setPreviousSummary(prevSnap.data());
                } else {
                    setPreviousSummary(null);
                }
            }
        } catch (err) {
            console.error('Error fetching summary:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [user, monthYear]);

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    // Calculate changes from previous month
    const changes = {
        income: previousSummary
            ? calculatePercentageChange(summary?.income || 0, previousSummary.income)
            : 0,
        expenses: previousSummary
            ? calculatePercentageChange(summary?.expenses || 0, previousSummary.expenses)
            : 0,
        savings: previousSummary
            ? calculatePercentageChange(summary?.savings || 0, previousSummary.savings)
            : 0,
    };

    // Save summary to Firestore
    const saveSummary = async (data) => {
        if (!user) return;

        try {
            if (USE_MOCK) {
                MOCK_SUMMARIES[monthYear] = { ...data, lastUpdated: new Date() };
                setSummary(MOCK_SUMMARIES[monthYear]);
                return;
            }

            const summaryRef = doc(db, `users/${user.uid}/monthly_summaries/${monthYear}`);
            await setDoc(summaryRef, {
                ...data,
                lastUpdated: serverTimestamp(),
            });

            setSummary(data);
        } catch (err) {
            console.error('Error saving summary:', err);
            throw err;
        }
    };

    return {
        summary,
        previousSummary,
        changes,
        loading,
        error,
        refetch: fetchSummary,
        saveSummary,
    };
}

export function useAllSummaries() {
    const { user } = useAuth();
    const [summaries, setSummaries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchAllSummaries = useCallback(async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (USE_MOCK) {
                const mockData = Object.entries(MOCK_SUMMARIES).map(([month, data]) => ({
                    month,
                    ...data,
                })).sort((a, b) => b.month.localeCompare(a.month));

                setSummaries(mockData);
            } else {
                const summariesRef = collection(db, `users/${user.uid}/monthly_summaries`);
                const summariesSnap = await getDocs(summariesRef);

                const allSummaries = summariesSnap.docs.map(doc => ({
                    month: doc.id,
                    ...doc.data(),
                })).sort((a, b) => b.month.localeCompare(a.month));

                setSummaries(allSummaries);
            }
        } catch (err) {
            console.error('Error fetching all summaries:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchAllSummaries();
    }, [fetchAllSummaries]);

    // Get available months
    const availableMonths = summaries.map(s => s.month);

    return {
        summaries,
        availableMonths,
        loading,
        error,
        refetch: fetchAllSummaries,
    };
}
