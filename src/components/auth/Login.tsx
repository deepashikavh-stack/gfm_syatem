import React, { useState } from 'react';
import { useAuth, UserRole } from '../../context/AuthContext';
import { LogIn, Eye, EyeOff, AlertCircle, UserPlus } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import logoImage from 'figma:asset/7da84b5fd9027eb803db5258e7e18b2f8d268dc0.png';

interface LoginProps {
    onFirstTimeSetup: (employeeId: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onFirstTimeSetup }) => {
    const { login } = useAuth();
    const [employeeId, setEmployeeId] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const roles: { value: UserRole; label: string }[] = [
        { value: 'ADMIN', label: 'Admin' },
        { value: 'MANAGER', label: 'GFM' },
        { value: 'REQUESTER', label: 'Requester' },
    ];

    const validateEmpCode = (code: string) => {
        // Enforce 8 digits
        return /^\d{8}$/.test(code);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!validateEmpCode(employeeId.trim())) {
            setError('EMP Code must be exactly 8 digits (e.g., 16000057)');
            return;
        }

        setIsLoading(true);

        try {
            const result = await login(employeeId.trim(), password, selectedRole);

            if (!result.success) {
                setError(result.error || 'Login failed');
            }
            // If successful, AuthContext will update user state and App will redirect
        } catch (err) {
            setError('An unexpected error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateProfile = () => {
        if (!employeeId.trim()) {
            setError('Please enter your EMP Code to set up your profile');
            return;
        }
        if (!validateEmpCode(employeeId.trim())) {
            setError('EMP Code must be exactly 8 digits (e.g., 16000057)');
            return;
        }
        onFirstTimeSetup(employeeId.trim());
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#5BA5A8] to-[#4a8a8c] flex items-center justify-center p-4">
            <div className="w-full mx-auto px-4">
                {/* Logo Card */}
                <div className="bg-white rounded-t-2xl p-6 text-center shadow-lg">
                    <div className="flex justify-center mb-4">
                        <div className="bg-white rounded-lg p-3 shadow-md">
                            <ImageWithFallback
                                src={logoImage}
                                alt="NEXTGEN Logo"
                                className="h-16 w-auto object-contain"
                            />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Facility Management System</h1>
                    <p className="text-sm text-gray-500 mt-1">Nextgen Facility Management</p>
                </div>

                {/* Login Form Card */}
                <div className="bg-white rounded-b-2xl shadow-xl p-8">
                    <h2 className="text-xl font-semibold text-gray-800 mb-6">Sign In</h2>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Role Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Select Role
                            </label>
                            <div className="relative">
                                <select
                                    value={selectedRole}
                                    onChange={(e) => {
                                        const newRole = e.target.value as UserRole;
                                        setSelectedRole(newRole);
                                        // Auto-fill demo credentials - REMOVED for real auth
                                        // Keeping empty to avoid confusion or add real demo users later
                                    }}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent bg-white appearance-none cursor-pointer"
                                >
                                    {roles.map((role) => (
                                        <option key={role.value} value={role.value}>
                                            {role.label}
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-500">
                                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                        <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* EMP Code */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                EMP Code
                            </label>
                            <input
                                type="text"
                                required
                                value={employeeId}
                                onChange={(e) => {
                                    // Only allow digits/numeric input if we want to force it, or just validate on submit.
                                    // Let's just update value for now to allow pasting
                                    setEmployeeId(e.target.value);
                                }}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent transition-all"
                                placeholder="Enter 8-digit EMP Code"
                                disabled={isLoading}
                                maxLength={8}
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent transition-all"
                                    placeholder="Enter your password"
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                                <AlertCircle size={18} className="flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#5BA5A8] text-white py-3 rounded-lg font-semibold hover:bg-[#4a8a8c] transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Signing in...</span>
                                </>
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    <span>Sign In</span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* New User / Setup Profile */}
                    <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                        <p className="text-sm text-gray-500 mb-3">
                            First time logging in?
                        </p>
                        <button
                            type="button"
                            onClick={handleCreateProfile}
                            className="w-full border-2 border-[#5BA5A8] text-[#5BA5A8] py-2.5 rounded-lg font-medium hover:bg-[#5BA5A8]/5 transition-colors flex items-center justify-center gap-2"
                        >
                            <UserPlus size={18} />
                            <span>Create Your Profile</span>
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};
