import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Building, Briefcase, IdCard, Shield, Bell, Save, Lock, AlertCircle, CheckCircle, Info, Camera } from 'lucide-react';
import ImageCropper from './ui/ImageCropper';
import { authService } from '../services/authService';

export const UserProfile: React.FC = () => {
    const { user, updateProfile, changePassword } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Cropper State
    const [cropperOpen, setCropperOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const [editData, setEditData] = useState<{
        contactNumber: string;
        notificationPreferences: { inApp: boolean; email: boolean };
    }>({
        contactNumber: user?.contactNumber || '',
        notificationPreferences: {
            inApp: user?.notificationPreferences?.inApp ?? true,
            email: user?.notificationPreferences?.email ?? true,
        },
    });

    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    if (!user) return null;

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result as string);
                setCropperOpen(true);
            };
            reader.readAsDataURL(file);
        }
        // Reset input value so same file can be selected again
        e.target.value = '';
    };

    const handleCropComplete = async (croppedImageBase64: string) => {
        if (!user.id) return;

        try {
            setIsUploading(true);

            // Convert Base64 to Blob
            const res = await fetch(croppedImageBase64);
            const blob = await res.blob();

            // Upload to Supabase Storage
            console.log("UserProfile: Starting upload for user", user.id);
            const publicUrl = await authService.uploadAvatar(user.id, blob);
            console.log("UserProfile: Upload result publicUrl:", publicUrl);

            if (publicUrl) {
                // Update Profile with new URL
                console.log("UserProfile: Updating profile for employeeId:", user.employeeId);
                await updateProfile(user.employeeId, { profileImage: publicUrl });
                setMessage({ type: 'success', text: 'Profile picture updated successfully!' });
            } else {
                console.error("UserProfile: Failed to get publicUrl from uploadAvatar");
                setMessage({ type: 'error', text: 'Failed to upload image.' });
            }
        } catch (error) {
            console.error("UserProfile: Error in handleCropComplete:", error);
            setMessage({ type: 'error', text: 'An error occurred while uploading.' });
        } finally {
            setIsUploading(false);
            setCropperOpen(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleSaveProfile = () => {
        updateProfile(user.employeeId, {
            contactNumber: editData.contactNumber,
            notificationPreferences: editData.notificationPreferences,
        });
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setIsEditing(false);
        setTimeout(() => setMessage(null), 3000);
    };

    const handleChangePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'New passwords do not match' });
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
            return;
        }

        const result = await changePassword(user.employeeId, passwordData.oldPassword, passwordData.newPassword);

        if (result.success) {
            setMessage({ type: 'success', text: 'Password changed successfully!' });
            setIsChangingPassword(false);
            setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setMessage(null), 3000);
        } else {
            setMessage({ type: 'error', text: result.error || 'Failed to change password' });
        }
    };

    return (
        <div className="bg-gray-50 p-4 md:p-6 h-full">

            {/* Image Cropper Modal */}
            {selectedImage && (
                <ImageCropper
                    open={cropperOpen}
                    imageSrc={selectedImage}
                    onClose={() => setCropperOpen(false)}
                    onComplete={handleCropComplete}
                />
            )}

            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Profile Information</h1>
                        <p className="text-sm text-gray-500 mt-1">Manage your account details and profile picture</p>
                    </div>

                    {/* Profile Picture Upload */}
                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <div className="w-20 h-20 rounded-full border-2 border-white shadow-md overflow-hidden bg-gray-200 relative">
                                {isUploading && (
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                                    </div>
                                )}
                                {user.profileImage ? (
                                    <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                        <User size={40} />
                                    </div>
                                )}
                            </div>
                            <label className={`absolute bottom-0 right-0 p-1.5 bg-[#5BA5A8] text-white rounded-full shadow-lg cursor-pointer hover:bg-[#4a8a8c] transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                <Camera size={14} />
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={isUploading} />
                            </label>
                        </div>
                        <div className="text-sm">
                            <p className="font-medium text-gray-700">Profile Photo</p>
                            <p className="text-gray-500 text-xs">JPG, GIF or PNG. Max size 2MB</p>
                        </div>
                    </div>
                </div>

                {/* Message Banner */}
                {message && (
                    <div className={`mb-6 flex items-center gap-2 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
                        }`}>
                        {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        <span>{message.text}</span>
                    </div>
                )}

                {/* HR Sync Info Banner */}
                <div className="mb-6 flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700">
                    <Info size={20} className="flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                        <p className="font-medium">Future HR Integration</p>
                        <p className="text-blue-600 mt-1">This profile may be auto-synced with HR system in the future. Some fields will become read-only when HR sync is enabled.</p>
                    </div>
                </div>

                {/* Profile Information Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-gray-800">Personal Details</h2>
                        {!isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="px-4 py-2 bg-[#5BA5A8] text-white rounded-lg hover:bg-[#4a8a8c] transition-colors text-sm font-medium"
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Read-only Fields */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-500">
                                <IdCard size={16} />
                                EMP Code
                            </label>
                            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 font-mono">
                                {user.employeeId}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-500">
                                <User size={16} />
                                Full Name
                            </label>
                            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
                                {user.fullName}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-500">
                                <Building size={16} />
                                Department
                            </label>
                            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
                                {user.department}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-500">
                                <Briefcase size={16} />
                                Designation
                            </label>
                            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
                                {user.designation}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-500">
                                <Shield size={16} />
                                Role
                            </label>
                            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                                    user.role === 'MANAGER' ? 'bg-blue-100 text-blue-800' :
                                        'bg-green-100 text-green-800'
                                    }`}>
                                    {user.role}
                                </span>
                            </div>
                        </div>

                        {/* Editable Field - Contact Number */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                <Phone size={16} />
                                Contact Number
                            </label>
                            {isEditing ? (
                                <input
                                    type="tel"
                                    value={editData.contactNumber}
                                    onChange={(e) => setEditData({ ...editData, contactNumber: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8]"
                                />
                            ) : (
                                <div className="px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-700">
                                    {user.contactNumber}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Notification Preferences */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Notification Preferences</h3>
                        <div className="space-y-3">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isEditing ? editData.notificationPreferences.inApp : user.notificationPreferences.inApp}
                                    onChange={(e) => isEditing && setEditData({
                                        ...editData,
                                        notificationPreferences: { ...editData.notificationPreferences, inApp: e.target.checked }
                                    })}
                                    disabled={!isEditing}
                                    className="w-5 h-5 text-[#5BA5A8] border-gray-300 rounded focus:ring-[#5BA5A8] disabled:opacity-50"
                                />
                                <div className="flex items-center gap-2">
                                    <Bell size={18} className="text-gray-600" />
                                    <span className="text-gray-700">In-App Notifications</span>
                                </div>
                            </label>

                        </div>
                    </div>

                    {/* Edit Actions */}
                    {isEditing && (
                        <div className="mt-6 flex items-center gap-3">
                            <button
                                onClick={handleSaveProfile}
                                className="flex items-center gap-2 px-4 py-2 bg-[#5BA5A8] text-white rounded-lg hover:bg-[#4a8a8c] transition-colors font-medium"
                            >
                                <Save size={18} />
                                Save Changes
                            </button>
                            <button
                                onClick={() => {
                                    setIsEditing(false);
                                    setEditData({
                                        contactNumber: user.contactNumber,
                                        notificationPreferences: user.notificationPreferences,
                                    });
                                }}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                </div>

                {/* Change Password Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">Security</h2>
                            <p className="text-sm text-gray-500 mt-1">Manage your password and security settings</p>
                        </div>
                        {!isChangingPassword && (
                            <button
                                onClick={() => setIsChangingPassword(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                            >
                                <Lock size={18} />
                                Change Password
                            </button>
                        )}
                    </div>

                    {isChangingPassword && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                                <input
                                    type="password"
                                    value={passwordData.oldPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8]"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                                <input
                                    type="password"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8]"
                                    placeholder="Min. 6 characters"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                                <input
                                    type="password"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8]"
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <button
                                    onClick={handleChangePassword}
                                    className="flex items-center gap-2 px-4 py-2 bg-[#5BA5A8] text-white rounded-lg hover:bg-[#4a8a8c] transition-colors font-medium"
                                >
                                    <Save size={18} />
                                    Update Password
                                </button>
                                <button
                                    onClick={() => {
                                        setIsChangingPassword(false);
                                        setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                                    }}
                                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
