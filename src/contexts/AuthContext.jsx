import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    updatePassword
} from 'firebase/auth';
import { auth, USE_MOCK } from '../lib/firebase';
import { INACTIVITY_TIMEOUT } from '../lib/constants';

const AuthContext = createContext();

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

// Mock user for development
const MOCK_USER = {
    uid: 'mock-user-123',
    email: 'demo@expensetracker.app',
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastActivity, setLastActivity] = useState(Date.now());

    // Track user activity
    const updateActivity = useCallback(() => {
        setLastActivity(Date.now());
    }, []);

    // Check for inactivity and logout
    useEffect(() => {
        if (!user) return;

        const checkInactivity = () => {
            const now = Date.now();
            if (now - lastActivity > INACTIVITY_TIMEOUT) {
                logout();
            }
        };

        const interval = setInterval(checkInactivity, 60000); // Check every minute

        // Track user activity
        const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
        events.forEach(event => {
            window.addEventListener(event, updateActivity);
        });

        return () => {
            clearInterval(interval);
            events.forEach(event => {
                window.removeEventListener(event, updateActivity);
            });
        };
    }, [user, lastActivity, updateActivity]);

    // Listen to auth state changes
    useEffect(() => {
        if (USE_MOCK) {
            // In mock mode, check localStorage for mock login state
            const mockLoggedIn = localStorage.getItem('mock-auth-state');
            if (mockLoggedIn === 'true') {
                setUser(MOCK_USER);
            }
            setLoading(false);
            return;
        }

        if (!auth) {
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = async (email, password) => {
        setError(null);

        if (USE_MOCK) {
            // Mock login
            if (email && password) {
                localStorage.setItem('mock-auth-state', 'true');
                setUser(MOCK_USER);
                return { user: MOCK_USER };
            } else {
                throw new Error('Email and password are required');
            }
        }

        if (!auth) {
            throw new Error('Firebase is not configured. Please check your .env file.');
        }

        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            return result;
        } catch (err) {
            setError(getAuthErrorMessage(err.code));
            throw err;
        }
    };

    const logout = async () => {
        setError(null);

        if (USE_MOCK) {
            localStorage.removeItem('mock-auth-state');
            setUser(null);
            return;
        }

        if (!auth) return;

        try {
            await signOut(auth);
        } catch (err) {
            setError('Failed to logout');
            throw err;
        }
    };

    const resetPassword = async (email) => {
        setError(null);

        if (USE_MOCK) {
            // Mock password reset
            console.log('Mock: Password reset email sent to', email);
            return;
        }

        if (!auth) {
            throw new Error('Firebase is not configured');
        }

        try {
            await sendPasswordResetEmail(auth, email);
        } catch (err) {
            setError(getAuthErrorMessage(err.code));
            throw err;
        }
    };

    const changePassword = async (newPassword) => {
        setError(null);

        if (USE_MOCK) {
            console.log('Mock: Password changed');
            return;
        }

        if (!auth || !auth.currentUser) {
            throw new Error('No user is logged in');
        }

        try {
            await updatePassword(auth.currentUser, newPassword);
        } catch (err) {
            setError(getAuthErrorMessage(err.code));
            throw err;
        }
    };

    const value = {
        user,
        loading,
        error,
        login,
        logout,
        resetPassword,
        changePassword,
        isAuthenticated: !!user,
        isMockMode: USE_MOCK,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// Helper function to get user-friendly error messages
function getAuthErrorMessage(code) {
    switch (code) {
        case 'auth/invalid-email':
            return 'Invalid email address';
        case 'auth/user-disabled':
            return 'This account has been disabled';
        case 'auth/user-not-found':
            return 'No account found with this email';
        case 'auth/wrong-password':
            return 'Incorrect password';
        case 'auth/too-many-requests':
            return 'Too many login attempts. Please try again later.';
        case 'auth/weak-password':
            return 'Password is too weak. Use at least 6 characters.';
        case 'auth/requires-recent-login':
            return 'Please login again to change your password';
        default:
            return 'An error occurred. Please try again.';
    }
}
