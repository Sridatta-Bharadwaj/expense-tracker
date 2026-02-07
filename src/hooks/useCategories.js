import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db, USE_MOCK } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { DEFAULT_CATEGORIES } from '@/lib/constants';
import { generateId } from '@/lib/utils';

// In-memory mock storage
let mockCategories = [...DEFAULT_CATEGORIES];

export function useCategories() {
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCategories = useCallback(async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (USE_MOCK) {
                setCategories([...mockCategories]);
            } else {
                const categoriesRef = doc(db, `users/${user.uid}/categories/list`);
                const categoriesSnap = await getDoc(categoriesRef);

                if (categoriesSnap.exists()) {
                    setCategories(categoriesSnap.data().list || []);
                } else {
                    // Initialize with default categories
                    await setDoc(categoriesRef, { list: DEFAULT_CATEGORIES });
                    setCategories([...DEFAULT_CATEGORIES]);
                }
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const addCategory = async (category) => {
        if (!user) return;

        const newCategory = {
            id: generateId(),
            ...category,
            isDefault: false,
            createdAt: new Date().toISOString(),
        };

        try {
            if (USE_MOCK) {
                mockCategories = [...mockCategories, newCategory];
                setCategories([...mockCategories]);
            } else {
                const categoriesRef = doc(db, `users/${user.uid}/categories/list`);
                await updateDoc(categoriesRef, {
                    list: arrayUnion(newCategory),
                });
                setCategories(prev => [...prev, newCategory]);
            }

            return newCategory;
        } catch (err) {
            console.error('Error adding category:', err);
            throw err;
        }
    };

    const updateCategory = async (id, updates) => {
        if (!user) return;

        try {
            const updatedCategories = categories.map(cat =>
                cat.id === id ? { ...cat, ...updates } : cat
            );

            if (USE_MOCK) {
                mockCategories = updatedCategories;
                setCategories([...mockCategories]);
            } else {
                const categoriesRef = doc(db, `users/${user.uid}/categories/list`);
                await setDoc(categoriesRef, { list: updatedCategories });
                setCategories(updatedCategories);
            }
        } catch (err) {
            console.error('Error updating category:', err);
            throw err;
        }
    };

    const deleteCategory = async (id) => {
        if (!user) return;

        const categoryToDelete = categories.find(cat => cat.id === id);
        if (!categoryToDelete) return;

        try {
            const updatedCategories = categories.filter(cat => cat.id !== id);

            if (USE_MOCK) {
                mockCategories = updatedCategories;
                setCategories([...mockCategories]);
            } else {
                const categoriesRef = doc(db, `users/${user.uid}/categories/list`);
                await setDoc(categoriesRef, { list: updatedCategories });
                setCategories(updatedCategories);
            }
        } catch (err) {
            console.error('Error deleting category:', err);
            throw err;
        }
    };

    const getCategoryById = (id) => {
        return categories.find(cat => cat.id === id);
    };

    const getCategoryColor = (id) => {
        const category = getCategoryById(id);
        return category?.color || '#A3A8A3';
    };

    return {
        categories,
        loading,
        error,
        addCategory,
        updateCategory,
        deleteCategory,
        getCategoryById,
        getCategoryColor,
        refetch: fetchCategories,
    };
}
