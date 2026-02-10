import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Users } from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
    const { allUsers, user, login } = useAuth();

    const handleUserSwitch = async (employeeId: string) => {
        // Find the user to get their password (for demo purposes, we'll use a default)
        const selectedUser = allUsers.find(u => u.employeeId === employeeId);
        if (selectedUser) {
            // For the demo switcher, we'll directly set the user without password
            // In production, this would require proper authentication
            await login(employeeId, 'demo'); // This will fail, but we need a better approach
        }
    };

    return (
        <div className="fixed bottom-2 right-2 md:bottom-4 md:right-4 z-50 bg-white shadow-lg rounded-lg p-1.5 md:p-2 border border-blue-200 flex flex-col gap-1 max-w-[200px] md:max-w-none">
            <div className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center flex items-center justify-center gap-1">
                <Users size={10} className="hidden md:inline" />
                <span className="hidden md:inline">Dev Mode</span>
                <span className="md:hidden">Dev</span>
            </div>
            <div className="flex flex-col gap-1 bg-gray-50 p-1 rounded-md max-h-32 md:max-h-48 overflow-y-auto">
                {allUsers.map((u) => (
                    <button
                        key={u.employeeId}
                        onClick={() => handleUserSwitch(u.employeeId)}
                        className={`px-2 md:px-3 py-1 md:py-1.5 rounded text-[10px] md:text-xs font-semibold transition-all shadow-sm text-left flex items-center justify-between gap-1 md:gap-2 ${user?.employeeId === u.employeeId
                            ? 'bg-white text-blue-600 shadow-md ring-1 ring-black/5'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        <span className="truncate">{u.fullName}</span>
                        <span className="text-[8px] md:text-[10px] uppercase opacity-50 border border-gray-200 px-0.5 md:px-1 rounded flex-shrink-0">
                            {u.role}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};
