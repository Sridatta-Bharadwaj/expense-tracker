import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, USE_MOCK } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { generateId, getMonthYear } from '@/lib/utils';

// Mock data for development
const mockP2PData = {
    '2026-02': {
        entries: [
            {
                id: 'p2p-1',
                name: 'Rahul',
                amount: 5000,
                date: '2026-02-10',
                type: 'they_owe_me',
                note: 'Dinner split',
                settled: false,
                createdAt: new Date().toISOString(),
            },
            {
                id: 'p2p-2',
                name: 'Priya',
                amount: 2500,
                date: '2026-02-05',
                type: 'i_owe_them',
                note: 'Movie tickets',
                settled: true,
                settledAt: '2026-02-06',
                createdAt: new Date().toISOString(),
            },
        ],
        netBalance: 2500,
    },
    '2026-01': {
        entries: [
            {
                id: 'p2p-3',
                name: 'Vikram',
                amount: 3000,
                date: '2026-01-15',
                type: 'they_owe_me',
                note: 'Trip expense share',
                settled: false,
                createdAt: new Date().toISOString(),
            },
        ],
        netBalance: 3000,
    },
};

export function useP2P(monthYear = getMonthYear(new Date())) {
    const { user } = useAuth();
    const [entries, setEntries] = useState([]);
    const [netBalance, setNetBalance] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Calculate net balance from entries
    const calculateNetBalance = (entryList) => {
        return entryList
            .filter(e => !e.settled)
            .reduce((acc, entry) => {
                if (entry.type === 'they_owe_me') {
                    return acc + entry.amount;
                } else {
                    return acc - entry.amount;
                }
            }, 0);
    };

    const fetchP2P = useCallback(async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (USE_MOCK) {
                const mockData = mockP2PData[monthYear] || { entries: [], netBalance: 0 };
                setEntries(mockData.entries);
                setNetBalance(calculateNetBalance(mockData.entries));
            } else {
                const p2pRef = doc(db, `users/${user.uid}/person_to_person/${monthYear}`);
                const p2pSnap = await getDoc(p2pRef);

                if (p2pSnap.exists()) {
                    const data = p2pSnap.data();
                    setEntries(data.entries || []);
                    setNetBalance(calculateNetBalance(data.entries || []));
                } else {
                    setEntries([]);
                    setNetBalance(0);
                }
            }
        } catch (err) {
            console.error('Error fetching P2P data:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [user, monthYear]);

    useEffect(() => {
        fetchP2P();
    }, [fetchP2P]);

    const addEntry = async (entry) => {
        if (!user) return;

        const newEntry = {
            id: generateId(),
            ...entry,
            settled: false,
            settledAt: null,
            createdAt: new Date().toISOString(),
        };

        try {
            const updatedEntries = [...entries, newEntry];
            const updatedNetBalance = calculateNetBalance(updatedEntries);

            if (USE_MOCK) {
                mockP2PData[monthYear] = {
                    entries: updatedEntries,
                    netBalance: updatedNetBalance,
                };
            } else {
                const p2pRef = doc(db, `users/${user.uid}/person_to_person/${monthYear}`);
                await setDoc(p2pRef, {
                    entries: updatedEntries,
                    netBalance: updatedNetBalance,
                });
            }

            setEntries(updatedEntries);
            setNetBalance(updatedNetBalance);

            return newEntry;
        } catch (err) {
            console.error('Error adding P2P entry:', err);
            throw err;
        }
    };

    const updateEntry = async (id, updates) => {
        if (!user) return;

        try {
            const updatedEntries = entries.map(entry =>
                entry.id === id ? { ...entry, ...updates } : entry
            );
            const updatedNetBalance = calculateNetBalance(updatedEntries);

            if (USE_MOCK) {
                mockP2PData[monthYear] = {
                    entries: updatedEntries,
                    netBalance: updatedNetBalance,
                };
            } else {
                const p2pRef = doc(db, `users/${user.uid}/person_to_person/${monthYear}`);
                await setDoc(p2pRef, {
                    entries: updatedEntries,
                    netBalance: updatedNetBalance,
                });
            }

            setEntries(updatedEntries);
            setNetBalance(updatedNetBalance);
        } catch (err) {
            console.error('Error updating P2P entry:', err);
            throw err;
        }
    };

    const deleteEntry = async (id) => {
        if (!user) return;

        try {
            const updatedEntries = entries.filter(entry => entry.id !== id);
            const updatedNetBalance = calculateNetBalance(updatedEntries);

            if (USE_MOCK) {
                mockP2PData[monthYear] = {
                    entries: updatedEntries,
                    netBalance: updatedNetBalance,
                };
            } else {
                const p2pRef = doc(db, `users/${user.uid}/person_to_person/${monthYear}`);
                await setDoc(p2pRef, {
                    entries: updatedEntries,
                    netBalance: updatedNetBalance,
                });
            }

            setEntries(updatedEntries);
            setNetBalance(updatedNetBalance);
        } catch (err) {
            console.error('Error deleting P2P entry:', err);
            throw err;
        }
    };

    const toggleSettled = async (id) => {
        const entry = entries.find(e => e.id === id);
        if (!entry) return;

        const updates = {
            settled: !entry.settled,
            settledAt: !entry.settled ? new Date().toISOString() : null,
        };

        await updateEntry(id, updates);
    };

    // Get unique person names for autocomplete
    const getPersonNames = () => {
        const names = new Set(entries.map(e => e.name));
        return Array.from(names);
    };

    // Get per-person summary
    const getPersonSummary = () => {
        const summary = {};

        entries.forEach(entry => {
            if (!summary[entry.name]) {
                summary[entry.name] = { theyOweMe: 0, iOweThem: 0, net: 0 };
            }

            if (!entry.settled) {
                if (entry.type === 'they_owe_me') {
                    summary[entry.name].theyOweMe += entry.amount;
                    summary[entry.name].net += entry.amount;
                } else {
                    summary[entry.name].iOweThem += entry.amount;
                    summary[entry.name].net -= entry.amount;
                }
            }
        });

        return summary;
    };

    return {
        entries,
        netBalance,
        loading,
        error,
        addEntry,
        updateEntry,
        deleteEntry,
        toggleSettled,
        getPersonNames,
        getPersonSummary,
        refetch: fetchP2P,
    };
}
