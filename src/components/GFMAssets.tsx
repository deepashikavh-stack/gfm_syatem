import { useState } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  FileText, 
  Database, 
  BarChart3, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Search,
  Plus,
  Eye,
  CheckCircle2,
  Wrench,
  AlertTriangle,
  Bell
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import backgroundImage from 'figma:asset/073d7677ade4de78ad63cd3bbefda4bb21795387.png';

interface Asset {
  id: string;
  name: string;
  category: string;
  location: string;
  condition: string;
  lastService: string;
  nextServiceDue: string;
  assignedTechnician: string;
}

const SAMPLE_ASSETS: Asset[] = [
  {
    id: 'AST-001',
    name: 'Split AC Unit - 2 Ton',
    category: 'AC',
    location: 'Grade 5-A',
    condition: 'Active',
    lastService: '15 Nov 2024',
    nextServiceDue: '30 Dec 2024', // 2 weeks from now
    assignedTechnician: 'John Smith'
  },
  {
    id: 'AST-002',
    name: 'Ceiling Fan',
    category: 'Fans',
    location: 'Grade 3-B',
    condition: 'Active',
    lastService: '01 Dec 2024',
    nextServiceDue: '01 Jun 2025',
    assignedTechnician: 'Mike Johnson'
  },
  {
    id: 'AST-003',
    name: 'Teacher Desk',
    category: 'Furniture',
    location: 'Staff Room',
    condition: 'Active',
    lastService: '10 Oct 2024',
    nextServiceDue: '10 Apr 2025',
    assignedTechnician: 'Sarah Williams'
  },
  {
    id: 'AST-004',
    name: 'Desktop Computer',
    category: 'IT Equipment',
    location: 'Office',
    condition: 'Under Repair',
    lastService: '05 Nov 2024',
    nextServiceDue: '05 Jan 2025', // 3 weeks from now
    assignedTechnician: 'Tom Anderson'
  },
  {
    id: 'AST-005',
    name: 'LED Panel Light',
    category: 'Electrical',
    location: 'Hall',
    condition: 'Active',
    lastService: '20 Nov 2024',
    nextServiceDue: '20 May 2025',
    assignedTechnician: 'David Brown'
  },
  {
    id: 'AST-006',
    name: 'Water Dispenser',
    category: 'Plumbing',
    location: 'Canteen',
    condition: 'Active',
    lastService: '12 Dec 2024',
    nextServiceDue: '12 Jan 2025', // 1 month from now
    assignedTechnician: 'John Smith'
  },
  {
    id: 'AST-007',
    name: 'Projector',
    category: 'IT Equipment',
    location: 'Grade 8-A',
    condition: 'Out of Service',
    lastService: '25 Oct 2024',
    nextServiceDue: '20 Dec 2024', // 5 days from now - urgent
    assignedTechnician: 'Mike Johnson'
  },
  {
    id: 'AST-008',
    name: 'Window AC - 1.5 Ton',
    category: 'AC',
    location: "Principal's Office",
    condition: 'Active',
    lastService: '30 Nov 2024',
    nextServiceDue: '28 Feb 2025',
    assignedTechnician: 'Sarah Williams'
  },
  {
    id: 'AST-009',
    name: 'Student Chair Set',
    category: 'Furniture',
    location: 'Grade 6-B',
    condition: 'Under Repair',
    lastService: '18 Nov 2024',
    nextServiceDue: '22 Dec 2024', // 1 week from now
    assignedTechnician: 'Tom Anderson'
  },
  {
    id: 'AST-010',
    name: 'Sink Faucet',
    category: 'Plumbing',
    location: 'Reception',
    condition: 'Active',
    lastService: '08 Dec 2024',
    nextServiceDue: '08 Mar 2025',
    assignedTechnician: 'David Brown'
  }
];

// Static example service notifications
const EXAMPLE_SERVICE_ALERTS = [
  {
    assetId: 'GEN-A-001',
    assetName: 'Generator – Block A',
    location: 'Block A',
    nextServiceDue: '20 Oct 2025',
    timeRemaining: '1 week',
    priority: 'urgent' as const,
    message: 'Service due in 1 week'
  },
  {
    assetId: 'ELV-ADM-001',
    assetName: 'Elevator – Admin Block',
    location: 'Admin Block',
    nextServiceDue: '27 Oct 2025',
    timeRemaining: '2 weeks',
    priority: 'warning' as const,
    message: 'Service due in 2 weeks'
  },
  {
    assetId: 'WP-BSM-001',
    assetName: 'Water Pump – Basement',
    location: 'Basement',
    nextServiceDue: '15 Nov 2025',
    timeRemaining: '1 month',
    priority: 'neutral' as const,
    message: 'Service due in 1 month'
  },
  {
    assetId: 'HVAC-B2-001',
    assetName: 'HVAC System – Block B2',
    location: 'Block B2',
    nextServiceDue: '18 Oct 2025',
    timeRemaining: '3 days',
    priority: 'urgent' as const,
    message: 'Service due in 3 days'
  }
];

interface GFMAssetsProps {
  onNavigate: (view: 'dashboard' | 'assets') => void;
}

export function GFMAssets({ onNavigate }: GFMAssetsProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [notificationsPanelOpen, setNotificationsPanelOpen] = useState(false);

  // Use static example service alerts
  const serviceNotifications = EXAMPLE_SERVICE_ALERTS;
  const notificationCount = serviceNotifications.length;

  // Filter assets based on selected filters
  const filteredAssets = SAMPLE_ASSETS.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         asset.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || asset.category === categoryFilter;
    const matchesLocation = locationFilter === 'All' || asset.location === locationFilter;
    const matchesStatus = statusFilter === 'All' || asset.condition === statusFilter;
    
    return matchesSearch && matchesCategory && matchesLocation && matchesStatus;
  });

  // Calculate stats
  const totalAssets = SAMPLE_ASSETS.length;
  const activeAssets = SAMPLE_ASSETS.filter(a => a.condition === 'Active').length;
  const underRepair = SAMPLE_ASSETS.filter(a => a.condition === 'Under Repair').length;

  return (
    <div className="flex h-[900px] overflow-hidden relative">
      {/* Background Image */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src={backgroundImage}
          alt="School Building"
          className="w-full h-full object-cover"
        />
        {/* Light overlay for readability */}
        <div className="absolute inset-0 bg-white/85"></div>
      </div>

      {/* Sidebar */}
      <div 
        className={`bg-[#5BA5A8] border-r border-gray-200 transition-all duration-300 flex flex-col relative z-10 h-full ${
          sidebarCollapsed ? 'w-[60px]' : 'w-[200px]'
        }`}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/20">
          {!sidebarCollapsed && (
            <h2 className="text-white font-semibold">FM Dashboard</h2>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-5 h-5 text-white" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-white" />
            )}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 py-4">
          <button
            onClick={() => onNavigate('dashboard')}
            className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors"
          >
            <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Dashboard</span>}
          </button>
          <button className="w-full px-4 py-3 flex items-center gap-3 bg-white/20 border-l-4 border-white text-white">
            <Package className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>GFM Assets</span>}
          </button>
          <button className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors">
            <FileText className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>BSM</span>}
          </button>
          <button className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors">
            <Database className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>SAP</span>}
          </button>
          <button className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors">
            <BarChart3 className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Reports</span>}
          </button>
          <button className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors">
            <Settings className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>
        </nav>

        {/* Logout */}
        <button className="w-full px-4 py-3 flex items-center gap-3 text-white hover:bg-white/10 transition-colors border-t border-white/20">
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col relative z-10 h-full">
        {/* Header */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
          <h1 className="text-[#1F3A93] text-2xl">GFM Assets</h1>
          <div className="flex items-center gap-3">
            {/* Service Alerts Button */}
            <button 
              onClick={() => setNotificationsPanelOpen(true)}
              className="bg-white border border-[#5BA5A8] text-[#5BA5A8] px-4 py-2 rounded-lg hover:bg-[#5BA5A8] hover:text-white transition-colors flex items-center gap-2 relative"
            >
              <Bell className="w-4 h-4" />
              <span>Service Alerts</span>
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                  {notificationCount}
                </span>
              )}
            </button>
            
            {/* Add New Asset Button */}
            <button className="bg-[#5BA5A8] text-white px-4 py-2 rounded-lg hover:bg-[#4A9499] transition-colors flex items-center gap-2">
              <Plus className="w-4 h-4" />
              <span>Add New Asset</span>
            </button>
          </div>
        </div>

        {/* Content Area - FIXED NO SCROLL */}
        <div className="flex-1 overflow-hidden p-6 flex flex-col">
          {/* Filters Row */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 mb-4 flex-shrink-0">
            <div className="grid grid-cols-4 gap-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search assets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
                />
              </div>

              {/* Category Dropdown */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
              >
                <option value="All">All Categories</option>
                <option value="AC">AC</option>
                <option value="Fans">Fans</option>
                <option value="Furniture">Furniture</option>
                <option value="IT Equipment">IT Equipment</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Others">Others</option>
              </select>

              {/* Location Dropdown */}
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
              >
                <option value="All">All Locations</option>
                <option value="Canteen">Canteen</option>
                <option value="Office">Office</option>
                <option value="Reception">Reception</option>
                <option value="Staff Room">Staff Room</option>
                <option value="Hall">Hall</option>
                <option value="Principal's Office">Principal's Office</option>
                {[...Array(10)].map((_, i) => (
                  <>
                    <option key={`a-${i + 1}`} value={`Grade ${i + 1}-A`}>Grade {i + 1}-A</option>
                    <option key={`b-${i + 1}`} value={`Grade ${i + 1}-B`}>Grade {i + 1}-B</option>
                  </>
                ))}
              </select>

              {/* Status Dropdown */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Under Repair">Under Repair</option>
                <option value="Out of Service">Out of Service</option>
              </select>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4 mb-4 flex-shrink-0">
            {/* Total Assets Card */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-5 border border-blue-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-blue-700 text-sm mb-1">Total Assets</p>
                  <p className="text-blue-900 text-3xl font-semibold">{totalAssets}</p>
                </div>
                <Package className="w-8 h-8 text-blue-600" />
              </div>
            </div>

            {/* Active Assets Card */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-5 border border-green-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-green-700 text-sm mb-1">Active Assets</p>
                  <p className="text-green-900 text-3xl font-semibold">{activeAssets}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
            </div>

            {/* Under Repair Card */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-5 border border-orange-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-orange-700 text-sm mb-1">Under Repair</p>
                  <p className="text-orange-900 text-3xl font-semibold">{underRepair}</p>
                </div>
                <Wrench className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Main Table - SCROLLABLE CONTAINER */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden flex-1 min-h-0 flex flex-col">
            <div className="overflow-x-auto overflow-y-auto max-h-[420px]">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Asset ID</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Asset Name</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Category</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Location</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Condition Status</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Last Service Date</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Next Service Due</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Assigned Technician</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAssets.map((asset) => {
                    const statusColor = 
                      asset.condition === 'Active' ? 'bg-green-100 text-green-800' :
                      asset.condition === 'Under Repair' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800';

                    return (
                      <tr key={asset.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-gray-900">{asset.id}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{asset.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{asset.category}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{asset.location}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs ${statusColor}`}>
                            {asset.condition}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{asset.lastService}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{asset.nextServiceDue}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{asset.assignedTechnician}</td>
                        <td className="px-4 py-3">
                          <button className="bg-[#5BA5A8] text-white px-3 py-1.5 rounded-lg hover:bg-[#4A9499] transition-colors flex items-center gap-1.5 text-sm">
                            <Eye className="w-4 h-4" />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Service Alerts Slide-over Panel */}
      {notificationsPanelOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setNotificationsPanelOpen(false)}
          ></div>
          
          {/* Notification Panel */}
          <div className="fixed top-0 right-0 w-[380px] h-full bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200 animate-slide-in">
            {/* Header */}
            <div className="h-16 px-5 flex items-center justify-between border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-[#5BA5A8]" />
                <div>
                  <h3 className="text-base text-gray-900 font-medium">Service Alerts</h3>
                  <p className="text-xs text-gray-500">Upcoming & overdue asset services</p>
                </div>
              </div>
              <button
                onClick={() => setNotificationsPanelOpen(false)}
                className="p-1.5 hover:bg-gray-100 rounded transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Notifications List - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 space-y-3">
                {serviceNotifications.map((notification, index) => {
                  let statusBadgeText = '';
                  let statusBadgeBg = '';
                  let statusBadgeTextColor = '';
                  let leftBorderColor = '';
                  
                  if (notification.priority === 'urgent') {
                    statusBadgeText = notification.timeRemaining === '3 days' ? '3 Days Left' : '1 Week Left';
                    statusBadgeBg = 'bg-red-100';
                    statusBadgeTextColor = 'text-red-700';
                    leftBorderColor = 'border-l-red-500';
                  } else if (notification.priority === 'warning') {
                    statusBadgeText = '2 Weeks Left';
                    statusBadgeBg = 'bg-orange-100';
                    statusBadgeTextColor = 'text-orange-700';
                    leftBorderColor = 'border-l-orange-500';
                  } else {
                    statusBadgeText = '1 Month Left';
                    statusBadgeBg = 'bg-gray-100';
                    statusBadgeTextColor = 'text-gray-700';
                    leftBorderColor = 'border-l-gray-400';
                  }

                  return (
                    <div 
                      key={index}
                      className={`bg-white rounded-xl border border-gray-200 ${leftBorderColor} border-l-4 shadow-sm hover:shadow-md transition-all cursor-pointer`}
                    >
                      <div className="p-4 space-y-3">
                        {/* Header Row */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Wrench className="w-5 h-5 text-[#5BA5A8]" />
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusBadgeBg} ${statusBadgeTextColor}`}>
                            {statusBadgeText}
                          </span>
                        </div>

                        {/* Title */}
                        <div>
                          <h4 className="font-semibold text-gray-900 text-sm">Service Due Reminder</h4>
                        </div>

                        {/* Body Content */}
                        <div className="space-y-1">
                          <p className="font-semibold text-gray-900 text-sm">{notification.assetName}</p>
                          <p className="text-xs text-gray-500">{notification.assetId}</p>
                          <p className="text-xs text-gray-600">Location: {notification.location}</p>
                          <p className="text-xs text-gray-600">Due Date: {notification.nextServiceDue}</p>
                          <p className="text-xs text-gray-700 mt-1.5">
                            {notification.priority === 'urgent' && notification.timeRemaining === '3 days' && '🚨 Service due in 3 days'}
                            {notification.priority === 'urgent' && notification.timeRemaining === '1 week' && '⚠️ Service due in 1 week'}
                            {notification.priority === 'warning' && '⏰ Service due in 2 weeks'}
                            {notification.priority === 'neutral' && '📅 Service due in 1 month'}
                          </p>
                        </div>

                        {/* Action Row */}
                        <div className="pt-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setNotificationsPanelOpen(false);
                            }}
                            className="text-[#2F80ED] text-sm font-medium hover:text-[#1F6FD4] transition-colors"
                          >
                            View Asset →
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}