import { useState } from 'react';
import { Save, Moon, Sun, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { LoadingSpinner } from '@/components/ui/loading';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { DATE_FORMATS, NUMBER_FORMATS, CURRENCY_POSITIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function Settings() {
    const { theme, setTheme } = useTheme();
    const { user, changePassword, isMockMode } = useAuth();
    const { toast } = useToast();

    const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
    const [numberFormat, setNumberFormat] = useState('indian');
    const [currencyPosition, setCurrencyPosition] = useState('before');
    const [isSaving, setIsSaving] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);

    const passwordForm = useForm({
        defaultValues: {
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
        },
    });

    const handleSavePreferences = async () => {
        setIsSaving(true);
        try {
            // Save to localStorage for now, in production save to Firestore
            localStorage.setItem('expense-tracker-preferences', JSON.stringify({
                dateFormat,
                numberFormat,
                currencyPosition,
            }));
            toast.success('Preferences saved successfully');
        } catch (err) {
            toast.error('Failed to save preferences');
        } finally {
            setIsSaving(false);
        }
    };

    const handleChangePassword = async (data) => {
        if (data.newPassword !== data.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (data.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setIsChangingPassword(true);
        try {
            await changePassword(data.currentPassword, data.newPassword);
            toast.success('Password changed successfully');
            setShowPasswordForm(false);
            passwordForm.reset();
        } catch (err) {
            toast.error(err.message || 'Failed to change password');
        } finally {
            setIsChangingPassword(false);
        }
    };

    return (
        <div className="space-y-8 max-w-2xl">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Customize your expense tracker experience
                </p>
            </div>

            {/* Theme Settings */}
            <Card>
                <CardHeader>
                    <CardTitle>Appearance</CardTitle>
                    <CardDescription>Customize the look and feel</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="text-base">Theme</Label>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Choose between light and dark mode
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setTheme('light')}
                                className={cn(
                                    'flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors',
                                    theme === 'light'
                                        ? 'border-sage-400 bg-sage-50 dark:bg-sage-900/30 text-sage-600'
                                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                                )}
                            >
                                <Sun className="h-4 w-4" />
                                Light
                            </button>
                            <button
                                onClick={() => setTheme('dark')}
                                className={cn(
                                    'flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors',
                                    theme === 'dark'
                                        ? 'border-sage-400 bg-sage-50 dark:bg-sage-900/30 text-sage-600 dark:text-sage-400'
                                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                                )}
                            >
                                <Moon className="h-4 w-4" />
                                Dark
                            </button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Display Preferences */}
            <Card>
                <CardHeader>
                    <CardTitle>Display Preferences</CardTitle>
                    <CardDescription>Configure how data is displayed</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Date Format */}
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="text-base">Date Format</Label>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Example: {DATE_FORMATS.find(f => f.value === dateFormat)?.example}
                            </p>
                        </div>
                        <Select value={dateFormat} onValueChange={setDateFormat}>
                            <SelectTrigger className="w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {DATE_FORMATS.map((format) => (
                                    <SelectItem key={format.value} value={format.value}>
                                        {format.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Number Format */}
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="text-base">Number Format</Label>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Example: {NUMBER_FORMATS.find(f => f.value === numberFormat)?.example}
                            </p>
                        </div>
                        <Select value={numberFormat} onValueChange={setNumberFormat}>
                            <SelectTrigger className="w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {NUMBER_FORMATS.map((format) => (
                                    <SelectItem key={format.value} value={format.value}>
                                        {format.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Currency Position */}
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="text-base">Currency Position</Label>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Example: {CURRENCY_POSITIONS.find(f => f.value === currencyPosition)?.example}
                            </p>
                        </div>
                        <Select value={currencyPosition} onValueChange={setCurrencyPosition}>
                            <SelectTrigger className="w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {CURRENCY_POSITIONS.map((format) => (
                                    <SelectItem key={format.value} value={format.value}>
                                        {format.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Button onClick={handleSavePreferences} disabled={isSaving}>
                        {isSaving ? (
                            <>
                                <LoadingSpinner size="sm" className="text-white" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="h-4 w-4" />
                                Save Preferences
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {/* Account Settings */}
            <Card>
                <CardHeader>
                    <CardTitle>Account</CardTitle>
                    <CardDescription>Manage your account settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Email */}
                    <div>
                        <Label className="text-base">Email</Label>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {user?.email}
                        </p>
                    </div>

                    {/* Change Password */}
                    {!showPasswordForm ? (
                        <Button
                            variant="outline"
                            onClick={() => setShowPasswordForm(true)}
                            disabled={isMockMode}
                        >
                            Change Password
                        </Button>
                    ) : (
                        <form onSubmit={passwordForm.handleSubmit(handleChangePassword)} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">Current Password</Label>
                                <Input
                                    id="currentPassword"
                                    type="password"
                                    {...passwordForm.register('currentPassword')}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">New Password</Label>
                                <Input
                                    id="newPassword"
                                    type="password"
                                    {...passwordForm.register('newPassword')}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    {...passwordForm.register('confirmPassword')}
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button type="submit" disabled={isChangingPassword}>
                                    {isChangingPassword ? (
                                        <>
                                            <LoadingSpinner size="sm" className="text-white" />
                                            Changing...
                                        </>
                                    ) : (
                                        'Change Password'
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setShowPasswordForm(false);
                                        passwordForm.reset();
                                    }}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    )}

                    {isMockMode && (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                            Password change is disabled in demo mode
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* About */}
            <Card>
                <CardHeader>
                    <CardTitle>About</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
                    <p>
                        <strong>Expense Tracker</strong> — Privacy-focused expense tracking
                    </p>
                    <p>
                        Version 1.0.0
                    </p>
                    <p>
                        Your data is stored securely and only monthly aggregates are saved.
                        Raw transaction data is never persisted.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
