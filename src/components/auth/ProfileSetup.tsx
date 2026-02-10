import React, { useState } from 'react';
import { useAuth, UserRole } from '../../context/AuthContext';
import { UserPlus, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import logoImage from 'figma:asset/7da84b5fd9027eb803db5258e7e18b2f8d268dc0.png';

interface ProfileSetupProps {
    employeeId: string;
    onComplete: () => void;
}

export const ProfileSetup: React.FC<ProfileSetupProps> = ({ employeeId, onComplete }) => {
    const { register, departments } = useAuth();
    const [formData, setFormData] = useState({
        fullName: '',
        department: '',
        designation: '',
        contactNumber: '',
        role: 'REQUESTER' as UserRole,
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setIsLoading(true);

        try {
            const result = await register({
                employeeId,
                password: formData.password,
                fullName: formData.fullName,
                department: formData.department,
                designation: formData.designation,
                contactNumber: formData.contactNumber,
                role: formData.role,
                role: formData.role,
                // permissions handled by context based on role
                notificationPreferences: { inApp: true, email: false },
                isFirstLogin: false,
                hrSyncEnabled: false,
            });

            if (result.success) {
                onComplete();
            } else {
                setError(result.error || 'Registration failed');
            }
        } catch (err) {
            setError('An unexpected error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    const activeDepartments = departments.filter(d => d.isActive);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#5BA5A8] to-[#4a8a8c] flex items-center justify-center p-4">
            <div className="w-full mx-auto px-4">
                {/* Header Card */}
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
                    <h1 className="text-2xl font-bold text-gray-800">Welcome!</h1>
                    <p className="text-sm text-gray-500 mt-1">Let's set up your profile</p>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-b-2xl shadow-xl p-6 md:p-8">
                    <div className="mb-6">
                        <div className="flex items-center gap-2 text-[#5BA5A8] mb-2">
                            <UserPlus size={24} />
                            <h2 className="text-xl font-semibold">First-Time Profile Setup</h2>
                        </div>
                        <p className="text-sm text-gray-500">
                            Complete your profile to access the Facility Management System
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* EMP Code (Read-only) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                EMP Code
                            </label>
                            <input
                                type="text"
                                value={employeeId}
                                readOnly
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                            />
                        </div>

                        {/* Full Name & Department */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Full Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Department
                                </label>
                                <select
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent bg-white"
                                >
                                    <option value="">Select Department</option>
                                    {activeDepartments.map(dept => (
                                        <option key={dept.id} value={dept.name}>{dept.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Designation & Contact */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Designation <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.designation}
                                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
                                    placeholder="Manager"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Contact Number
                                </label>
                                <input
                                    type="tel"
                                    value={formData.contactNumber}
                                    onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
                                    placeholder="+92-300-1234567"
                                />
                            </div>
                        </div>

                        {/* Role */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Role <span className="text-red-500">*</span>
                            </label>
                            <select
                                required
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent bg-white"
                            >
                                <option value="REQUESTER">Requester</option>
                                <option value="MANAGER">GFM Facility Manager / Executive</option>
                                <option value="ADMIN">System Admin</option>
                            </select>
                            <p className="text-xs text-gray-500 mt-1">
                                Your role determines system access and permissions
                            </p>
                        </div>

                        {/* Password */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
                                        placeholder="Min. 6 characters"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Confirm Password <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
                                    placeholder="Re-enter password"
                                />
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                                <AlertCircle size={18} className="flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#5BA5A8] text-white py-3 rounded-lg font-semibold hover:bg-[#4a8a8c] transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Creating Profile...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={20} />
                                    <span>Save Profile & Continue</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
