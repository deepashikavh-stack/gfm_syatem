import React, { useState } from 'react';
import { useAuth, UserProfile, UserRole, UserPermissions } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, X, Check, Search } from 'lucide-react';

export const UserManagement: React.FC = () => {
    const { allUsers, createUser, updateUser, deactivateUser, departments } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingUser, setEditingUser] = useState<UserProfile | null>(null);

    const initialFormState = {
        employeeId: '',
        fullName: '',
        department: '',
        designation: '',
        contactNumber: '',
        role: 'MANAGER' as UserRole,
        password: '',
    };

    const [formData, setFormData] = useState(initialFormState);
    const [permissions, setPermissions] = useState<UserPermissions>({
        dashboard: true,
        assets: false,
        reports: false,
        bsm: false,
        sap: false,
        projects: false,
        settings: false,
    });

    const handleOpenModal = (user?: UserProfile) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                employeeId: user.employeeId,
                fullName: user.fullName,
                department: user.department,
                designation: user.designation,
                contactNumber: user.contactNumber,
                role: user.role,
                password: '',
            });
            setPermissions(user.permissions);
        } else {
            setEditingUser(null);
            setFormData(initialFormState);
            setPermissions({
                dashboard: true,
                assets: false,
                reports: false,
                bsm: false,
                sap: false,
                projects: false,
                settings: false,
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingUser) {
            updateUser(editingUser.employeeId, {
                fullName: formData.fullName,
                department: formData.department,
                designation: formData.designation,
                contactNumber: formData.contactNumber,
                role: formData.role,
                permissions,
            });
        } else {
            if (!formData.password) {
                alert('Password is required for new users');
                return;
            }
            createUser({
                employeeId: formData.employeeId,
                password: formData.password,
                fullName: formData.fullName,
                department: formData.department,
                designation: formData.designation,
                contactNumber: formData.contactNumber,
                role: formData.role,
                permissions,
                notificationPreferences: { inApp: true, email: false },
                isFirstLogin: false,
                hrSyncEnabled: false,
            });
        }
        setIsModalOpen(false);
    };

    const handleDelete = (employeeId: string) => {
        if (window.confirm('Are you sure you want to deactivate this user?')) {
            deactivateUser(employeeId);
        }
    };

    const filteredUsers = allUsers.filter(user =>
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const activeDepartments = departments.filter(d => d.isActive);

    return (
        <div className="flex-1 h-full bg-gray-50 flex flex-col">
            {/* Header */}
            <div className="px-4 md:px-8 py-4 md:py-6 bg-white border-b border-gray-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-gray-800">User Management</h1>
                    <p className="text-sm md:text-base text-gray-500 mt-1">Manage system users and their access permissions</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 bg-[#5BA5A8] text-white px-3 md:px-4 py-2 rounded-lg hover:bg-[#4a8a8c] transition-colors shadow-sm text-sm md:text-base whitespace-nowrap"
                >
                    <Plus size={18} className="md:w-5 md:h-5" />
                    <span className="hidden sm:inline">Add New User</span>
                    <span className="sm:hidden">Add User</span>
                </button>
            </div>

            {/* Content */}
            <div className="p-4 md:p-8 flex-1 overflow-auto">
                {/* Search */}
                <div className="mb-4 md:mb-6 relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent transition-all"
                    />
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[640px]">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">EMP Code / Name</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Active Modules</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredUsers.map((user) => (
                                    <tr key={user.employeeId} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-900">{user.fullName}</span>
                                                <span className="text-sm text-gray-500">{user.employeeId}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-gray-700">{user.department}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                                                    user.role === 'MANAGER' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-green-100 text-green-800'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {Object.entries(user.permissions).map(([key, value]) => (
                                                    value && (
                                                        <span key={key} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600 uppercase tracking-wide border border-gray-200">
                                                            {key}
                                                        </span>
                                                    )
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleOpenModal(user)}
                                                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all"
                                                    title="Edit User"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(user.employeeId)}
                                                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
                                                    title="Deactivate User"
                                                    disabled={user.role === 'ADMIN' && user.employeeId === 'EMP001'}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {filteredUsers.length === 0 && (
                        <div className="p-4 md:p-8 text-center text-gray-500 text-sm md:text-base">
                            No users found matching your search.
                        </div>
                    )}
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                            <h2 className="text-xl font-bold text-gray-800">
                                {editingUser ? 'Edit User' : 'Create New User'}
                            </h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {/* Employee ID */}
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">EMP Code</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.employeeId}
                                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] text-sm"
                                    placeholder="16000057"
                                    disabled={!!editingUser}
                                />
                            </div>

                            {/* Full Name & Department */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] text-sm"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Department</label>
                                    <select
                                        value={formData.department}
                                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] text-sm bg-white"
                                    >
                                        <option value="">Select</option>
                                        {activeDepartments.map(dept => (
                                            <option key={dept.id} value={dept.name}>{dept.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Designation & Contact */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Designation</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.designation}
                                        onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] text-sm"
                                        placeholder="Manager"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Contact</label>
                                    <input
                                        type="tel"
                                        value={formData.contactNumber}
                                        onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] text-sm"
                                        placeholder="+92-300-1234567"
                                    />
                                </div>
                            </div>

                            {/* Role */}
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">Role</label>
                                <select
                                    required
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] text-sm bg-white"
                                >
                                    <option value="ADMIN">Admin</option>
                                    <option value="MANAGER">Facility Manager</option>
                                    <option value="REQUESTER">Requester</option>
                                </select>
                            </div>

                            {/* Password (only for new users) */}
                            {!editingUser && (
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Password</label>
                                    <input
                                        type="password"
                                        required={!editingUser}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] text-sm"
                                        placeholder="Min. 6 characters"
                                    />
                                </div>
                            )}

                            {/* Module Permissions */}
                            <div className="space-y-3 pt-2">
                                <label className="text-sm font-medium text-gray-700 block border-b border-gray-100 pb-1">
                                    Module Permissions
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    {Object.keys(permissions).map((key) => (
                                        <label key={key} className="flex items-center space-x-2 cursor-pointer group">
                                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors
                        ${permissions[key as keyof UserPermissions]
                                                    ? 'bg-[#5BA5A8] border-[#5BA5A8]'
                                                    : 'border-gray-300 bg-white group-hover:border-[#5BA5A8]'}`}
                                            >
                                                {permissions[key as keyof UserPermissions] && <Check size={12} className="text-white" />}
                                            </div>
                                            <input
                                                type="checkbox"
                                                className="hidden"
                                                checked={permissions[key as keyof UserPermissions]}
                                                onChange={(e) => setPermissions({
                                                    ...permissions,
                                                    [key]: e.target.checked
                                                })}
                                            />
                                            <span className="text-sm text-gray-600 capitalize select-none">{key}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-medium text-white bg-[#5BA5A8] hover:bg-[#4a8a8c] rounded-lg shadow-sm transition-colors"
                                >
                                    {editingUser ? 'Save Changes' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
