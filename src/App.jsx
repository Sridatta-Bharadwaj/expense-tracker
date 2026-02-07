import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';

// Pages
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Upload from '@/pages/Upload';
import Review from '@/pages/Review';
import Categories from '@/pages/Categories';
import P2P from '@/pages/P2P';
import Analytics from '@/pages/Analytics';
import Settings from '@/pages/Settings';
import Data from '@/pages/Data';

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <ToastProvider>
                    <BrowserRouter>
                        <Routes>
                            {/* Public routes */}
                            <Route path="/login" element={<Login />} />

                            {/* Protected routes */}
                            <Route element={<ProtectedRoute />}>
                                <Route element={<Layout />}>
                                    <Route path="/dashboard" element={<Dashboard />} />
                                    <Route path="/upload" element={<Upload />} />
                                    <Route path="/review/:monthYear" element={<Review />} />
                                    <Route path="/categories" element={<Categories />} />
                                    <Route path="/p2p" element={<P2P />} />
                                    <Route path="/analytics" element={<Analytics />} />
                                    <Route path="/settings" element={<Settings />} />
                                    <Route path="/data" element={<Data />} />
                                </Route>
                            </Route>

                            {/* Redirect root to dashboard */}
                            <Route path="/" element={<Navigate to="/dashboard" replace />} />

                            {/* 404 - Redirect to dashboard */}
                            <Route path="*" element={<Navigate to="/dashboard" replace />} />
                        </Routes>
                    </BrowserRouter>
                </ToastProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
