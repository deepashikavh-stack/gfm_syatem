import { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Clock,
  Briefcase,
  TrendingUp,
  CheckCircle,
  BarChart3,
  Settings,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'requests', label: 'All Requests', icon: <FileText className="w-5 h-5" /> },
  { id: 'pending', label: 'Pending Approvals', icon: <Clock className="w-5 h-5" /> },
  { id: 'assigned', label: 'Assigned Jobs', icon: <Briefcase className="w-5 h-5" /> },
  { id: 'progress', label: 'Technician Progress', icon: <TrendingUp className="w-5 h-5" /> },
  { id: 'completed', label: 'Completed Jobs', icon: <CheckCircle className="w-5 h-5" /> },
  { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
];

export function Sidebar() {
  const [activeItem, setActiveItem] = useState('dashboard');

  return (
    <aside className="w-64 bg-[#066A78] text-white flex-shrink-0">
      <div className="p-6">
        <div className="mb-8">
          <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
            <LayoutDashboard className="w-6 h-6" />
          </div>
        </div>
        
        <nav className="space-y-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveItem(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeItem === item.id
                  ? 'bg-[#0A8C9D] text-white'
                  : 'text-white/80 hover:bg-white/10'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}
