import React, { useState } from 'react';
import { UserManagement } from './UserManagement';
import { Settings, Users, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';


interface AdminDashboardProps {
    onNavigate?: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
    const [activeTab, setActiveTab] = useState<'users' | 'settings'>('users');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { logout, user } = useAuth();

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
            {/* Mobile Hamburger Button */}
            <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#1e293b] text-white rounded-lg shadow-lg"
            >
                {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed lg:relative inset-y-0 left-0 z-40
                w-64 bg-[#1e293b] text-white flex flex-col flex-shrink-0 
                transition-transform duration-300 ease-in-out
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-4 md:p-6 border-b border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#5BA5A8] rounded-lg flex items-center justify-center">
                            <LayoutDashboard size={18} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-base md:text-lg font-bold tracking-wide">Admin Portal</h2>
                            <p className="text-xs text-gray-400">System Administration</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 py-4 md:py-6 px-3 space-y-1 overflow-y-auto">
                    <button
                        onClick={() => {
                            setActiveTab('users');
                            setIsSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 md:px-4 py-2 md:py-3 text-sm font-medium rounded-lg transition-colors
              ${activeTab === 'users'
                                ? 'bg-[#5BA5A8] text-white shadow-lg shadow-[#5BA5A8]/20'
                                : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
                    >
                        <Users size={20} />
                        <span>User Management</span>
                    </button>

                    <button
                        onClick={() => {
                            setActiveTab('settings');
                            setIsSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 md:px-4 py-2 md:py-3 text-sm font-medium rounded-lg transition-colors
              ${activeTab === 'settings'
                                ? 'bg-[#5BA5A8] text-white shadow-lg shadow-[#5BA5A8]/20'
                                : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
                    >
                        <Settings size={20} />
                        <span>System Settings</span>
                    </button>
                </nav>

                <div className="p-3 md:p-4 border-t border-gray-700">
                    <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4 px-2">
                        <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold">
                            {user?.fullName.charAt(0)}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-medium truncate">{user?.fullName}</p>
                            <p className="text-xs text-gray-400 truncate">@{user?.employeeId}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-2 px-3 md:px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                        <LogOut size={18} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {activeTab === 'users' && <UserManagement />}
                {activeTab === 'settings' && (
                    <div className="flex-1 flex items-center justify-center bg-gray-50 text-gray-400 flex-col gap-4 p-4">
                        <Settings size={64} className="opacity-20 w-12 h-12 md:w-16 md:h-16" />
                        <p className="text-base md:text-lg font-medium text-center">System Settings Module</p>
                        <p className="text-sm text-center">Global configuration options will appear here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
