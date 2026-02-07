import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, Wallet, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/ui/loading';

const loginSchema = z.object({
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(1, 'Password is required'),
});

const resetSchema = z.object({
    email: z.string().email('Please enter a valid email address'),
});

export default function Login() {
    const navigate = useNavigate();
    const { login, resetPassword, isMockMode } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showReset, setShowReset] = useState(false);
    const [resetSent, setResetSent] = useState(false);

    const loginForm = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const resetForm = useForm({
        resolver: zodResolver(resetSchema),
        defaultValues: {
            email: '',
        },
    });

    const handleLogin = async (data) => {
        setIsLoading(true);
        setError('');

        try {
            await login(data.email, data.password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Failed to login. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (data) => {
        setIsLoading(true);
        setError('');

        try {
            await resetPassword(data.email);
            setResetSent(true);
        } catch (err) {
            setError(err.message || 'Failed to send reset email.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark p-4">
            <div className="w-full max-w-md space-y-8">
                {/* Logo and Title */}
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-sage-400 text-white mb-4">
                        <Wallet className="h-8 w-8" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Expense Tracker
                    </h1>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">
                        Privacy-focused expense tracking
                    </p>
                </div>

                {/* Mock Mode Info */}
                {isMockMode && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                        <div className="flex gap-3">
                            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-400">
                                    Demo Mode Active
                                </p>
                                <p className="text-sm text-yellow-700 dark:text-yellow-500 mt-1">
                                    Enter any email and password to login. No Firebase connection required.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Login Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            {showReset ? 'Reset Password' : 'Welcome Back'}
                        </CardTitle>
                        <CardDescription>
                            {showReset
                                ? 'Enter your email to receive a password reset link'
                                : 'Sign in to your account to continue'
                            }
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Error Message */}
                        {error && (
                            <div className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
                                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Reset Success Message */}
                        {resetSent && (
                            <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm">
                                Password reset email sent! Check your inbox.
                            </div>
                        )}

                        {showReset ? (
                            /* Reset Password Form */
                            <form onSubmit={resetForm.handleSubmit(handleResetPassword)} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="reset-email">Email</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="reset-email"
                                            type="email"
                                            placeholder="Enter your email"
                                            className="pl-10"
                                            {...resetForm.register('email')}
                                        />
                                    </div>
                                    {resetForm.formState.errors.email && (
                                        <p className="text-sm text-red-500">
                                            {resetForm.formState.errors.email.message}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" className="w-full" disabled={isLoading}>
                                    {isLoading ? (
                                        <>
                                            <LoadingSpinner size="sm" className="text-white" />
                                            Sending...
                                        </>
                                    ) : (
                                        'Send Reset Link'
                                    )}
                                </Button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowReset(false);
                                        setResetSent(false);
                                        setError('');
                                    }}
                                    className="w-full text-center text-sm text-sage-500 hover:text-sage-600 dark:text-sage-400"
                                >
                                    Back to login
                                </button>
                            </form>
                        ) : (
                            /* Login Form */
                            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="Enter your email"
                                            className="pl-10"
                                            {...loginForm.register('email')}
                                        />
                                    </div>
                                    {loginForm.formState.errors.email && (
                                        <p className="text-sm text-red-500">
                                            {loginForm.formState.errors.email.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="Enter your password"
                                            className="pl-10 pr-10"
                                            {...loginForm.register('password')}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {loginForm.formState.errors.password && (
                                        <p className="text-sm text-red-500">
                                            {loginForm.formState.errors.password.message}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" className="w-full" disabled={isLoading}>
                                    {isLoading ? (
                                        <>
                                            <LoadingSpinner size="sm" className="text-white" />
                                            Signing in...
                                        </>
                                    ) : (
                                        'Sign In'
                                    )}
                                </Button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowReset(true);
                                        setError('');
                                    }}
                                    className="w-full text-center text-sm text-sage-500 hover:text-sage-600 dark:text-sage-400"
                                >
                                    Forgot your password?
                                </button>
                            </form>
                        )}
                    </CardContent>
                </Card>

                {/* Footer */}
                <p className="text-center text-xs text-gray-400 dark:text-gray-500">
                    Your data stays private. Only monthly aggregates are stored.
                </p>
            </div>
        </div>
    );
}
