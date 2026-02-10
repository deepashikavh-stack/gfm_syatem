import { Users } from 'lucide-react';

interface RoleSwitcherProps {
  currentRole: 'MANAGER' | 'REQUESTER';
  onRoleChange: (role: 'MANAGER' | 'REQUESTER') => void;
}

export function RoleSwitcher({ currentRole, onRoleChange }: RoleSwitcherProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-white p-2 rounded-lg shadow-lg border border-gray-200">
      <div className="flex items-center gap-2 px-2 py-1 bg-gray-100 rounded">
        <Users className="w-4 h-4 text-gray-600" />
        <span className="text-xs font-medium text-gray-600">Test Mode</span>
      </div>
      <div className="flex bg-gray-100 p-1 rounded-md">
        <button
          onClick={() => onRoleChange('MANAGER')}
          className={`px-3 py-1 text-xs font-medium rounded-sm transition-all ${currentRole === 'MANAGER'
              ? 'bg-white text-[#0A8C9D] shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          Manager
        </button>
        <button
          onClick={() => onRoleChange('REQUESTER')}
          className={`px-3 py-1 text-xs font-medium rounded-sm transition-all ${currentRole === 'REQUESTER'
              ? 'bg-white text-[#0A8C9D] shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          Requester
        </button>
      </div>
    </div>
  );
}
