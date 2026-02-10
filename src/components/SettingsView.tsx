import React, { useState, useEffect } from 'react';
import {
    Settings as SettingsIcon,
    Bell,
    Shield,
    Monitor,
    Moon,
    Sun,
    Save,
    CheckCircle2,
    Lock,
    Mail,
    Smartphone,
    Layout
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
// import { authService } from '../services/authService';

export const SettingsView: React.FC = () => {
    const { user, updateProfile } = useAuth();
    const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'security'>('general');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // State for Notifications
    const [notifications, setNotifications] = useState({
        email: false,
        inApp: true,
        push: false
    });

    // State for General
    const [theme, setTheme] = useState<'light' | 'dark'>('light');

    // Load initial preferences
    useEffect(() => {
        if (user?.notificationPreferences) {
            setNotifications(prev => ({ ...prev, ...user.notificationPreferences }));
        }
        // Could load theme/lang from user profile if those fields existed, defaulting for now
    }, [user]);

    const handleNotificationToggle = (key: keyof typeof notifications) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSave = async () => {
        if (!user?.employeeId) return;
        setIsLoading(true);
        setMessage(null);
        try {
            await updateProfile(user.employeeId, {
                notificationPreferences: notifications,
                // theme, language would go here if backend supported
            });
            setMessage({ type: 'success', text: 'Settings saved successfully!' });
        } catch (error) {
            console.error(error);
            setMessage({ type: 'error', text: 'Failed to save settings.' });
        } finally {
            setIsLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    return (
        <div className="w-full h-full flex flex-col bg-gray-50 overflow-hidden">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-8 py-6 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                        <SettingsIcon className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                        <p className="text-gray-500 text-sm">Manage your preferences and account security</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar Navigation */}
                <div className="w-64 bg-white border-r border-gray-200 flex-shrink-0 py-6">
                    <nav className="space-y-1 px-3">
                        <button
                            onClick={() => setActiveTab('general')}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'general' ? 'bg-[#5BA5A8]/10 text-[#0A8C9D]' : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <Layout className="w-4 h-4" />
                            General
                        </button>
                        <button
                            onClick={() => setActiveTab('notifications')}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'notifications' ? 'bg-[#5BA5A8]/10 text-[#0A8C9D]' : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <Bell className="w-4 h-4" />
                            Notifications
                        </button>
                        <button
                            onClick={() => setActiveTab('security')}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'security' ? 'bg-[#5BA5A8]/10 text-[#0A8C9D]' : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <Shield className="w-4 h-4" />
                            Security
                        </button>
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-2xl mx-auto space-y-6">

                        {/* Success/Error Message */}
                        {message && (
                            <div className={`p-4 rounded-lg flex items-center gap-3 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                                } animate-in fade-in slide-in-from-top-2`}>
                                {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
                                <p className="text-sm font-medium">{message.text}</p>
                            </div>
                        )}

                        {/* General Tab */}
                        {activeTab === 'general' && (
                            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                                        <h3 className="text-base font-semibold text-gray-900">Appearance & Language</h3>
                                    </div>
                                    <div className="p-6 space-y-6">
                                        {/* Theme */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                                    <Monitor className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">Interface Theme</p>
                                                    <p className="text-sm text-gray-500">Select your preferred color scheme</p>
                                                </div>
                                            </div>
                                            <div className="flex bg-gray-100 p-1 rounded-lg">
                                                <button
                                                    onClick={() => setTheme('light')}
                                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${theme === 'light' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                                        }`}
                                                >
                                                    <Sun className="w-4 h-4" />
                                                    Light
                                                </button>
                                                <button
                                                    onClick={() => setTheme('dark')}
                                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${theme === 'dark' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                                        }`}
                                                >
                                                    <Moon className="w-4 h-4" />
                                                    Dark
                                                </button>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Notifications Tab */}
                        {activeTab === 'notifications' && (
                            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                                        <h3 className="text-base font-semibold text-gray-900">Notification Preferences</h3>
                                    </div>
                                    <div className="p-6 space-y-6">
                                        {/* Email */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                                                    <Mail className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">Email Notifications</p>
                                                    <p className="text-sm text-gray-500">Receive summaries and updates via email</p>
                                                </div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications.email}
                                                    onChange={() => handleNotificationToggle('email')}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus: ring-4 peer-focus:ring-[#5BA5A8]/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0A8C9D]"></div>
                                            </label>
                                        </div>

                                        {/* Push */}
                                        <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                                                    <Smartphone className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">Push Notifications</p>
                                                    <p className="text-sm text-gray-500">Receive real-time alerts on your device</p>
                                                </div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications.push}
                                                    onChange={() => handleNotificationToggle('push')}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#5BA5A8]/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0A8C9D]"></div>
                                            </label>
                                        </div>

                                        {/* In-App */}
                                        <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                                                    <Bell className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">In-App Alerts</p>
                                                    <p className="text-sm text-gray-500">Show badges and banners within the dashboard</p>
                                                </div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications.inApp}
                                                    onChange={() => handleNotificationToggle('inApp')}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#5BA5A8]/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0A8C9D]"></div>
                                            </label>
                                        </div>

                                        <div className="pt-6 border-t border-gray-100 flex justify-end">
                                            <button
                                                onClick={handleSave}
                                                disabled={isLoading}
                                                className="flex items-center gap-2 bg-[#0A8C9D] text-white px-4 py-2 rounded-lg hover:bg-[#087b8a] transition-colors disabled:opacity-50"
                                            >
                                                {isLoading ? 'Saving...' : (
                                                    <>
                                                        <Save className="w-4 h-4" />
                                                        Save Preferences
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Security Tab */}
                        {activeTab === 'security' && (
                            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                                        <h3 className="text-base font-semibold text-gray-900">Password & Security</h3>
                                    </div>
                                    <div className="p-6">
                                        <div className="flex items-start gap-4 p-4 bg-orange-50 border border-orange-100 rounded-lg mb-6">
                                            <div className="p-2 bg-orange-100 rounded-lg text-orange-600 mt-1">
                                                <Lock className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold text-orange-800">Change Password</h4>
                                                <p className="text-sm text-orange-600 mt-1">To change your password, please use the specific password reset form or the "My Profile" section for now. We are migrating security controls here soon.</p>
                                                <button className="mt-3 text-sm font-medium text-orange-700 hover:text-orange-900 underline">
                                                    Go to Profile Settings
                                                </button>
                                            </div>
                                        </div>

                                        <div className="border-t border-gray-100 pt-6">
                                            <h4 className="text-sm font-medium text-gray-900 mb-4">Login Sessions</h4>
                                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200">
                                                        <Monitor className="w-5 h-5 text-gray-500" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">MacBook Pro 16"</p>
                                                        <p className="text-xs text-gray-500">San Francisco, USA • Just now</p>
                                                    </div>
                                                </div>
                                                <span className="text-xs font-medium text-green-600 bg-green-100 px-2.5 py-1 rounded-full">Current</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};
