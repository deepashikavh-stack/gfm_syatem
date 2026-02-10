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
  AlertCircle,
  Clock,
  CheckCircle2,
  FileCheck,
  ClipboardList,
  Play,
  CheckCircle,
  Bell,
  FileText as FileIcon,
  UserCheck,
  AlertTriangle,
  Wrench,
  Filter,
  X,
  UserCircle,
  Settings2,
  User,
  Briefcase // Added
} from 'lucide-react';
import type { JobRequest, Alert } from '../App';
import { ProfileDropdown } from './ProfileDropdown';
import { ImageWithFallback } from './figma/ImageWithFallback';
import backgroundImage from 'figma:asset/073d7677ade4de78ad63cd3bbefda4bb21795387.png';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from './UserProfile';
import { SettingsView } from './SettingsView';

interface DesktopDashboardProps {
  jobRequests: JobRequest[];
  alerts: Alert[];
  onJobClick: (job: JobRequest) => void;
  onAttendJobClick: (job: JobRequest) => void;
  onNavigate: (view: 'dashboard' | 'assets' | 'reports' | 'profile' | 'settings' | 'projects') => void;
}

export function DesktopDashboard({
  jobRequests,
  alerts,
  onJobClick,
  onAttendJobClick,
  onNavigate
}: DesktopDashboardProps) {
  const { user, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [alertsPanelOpen, setAlertsPanelOpen] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'profile' | 'settings'>('dashboard');

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Filter job requests
  const filteredJobRequests = jobRequests.filter((job) => {
    // Status filter
    if (statusFilter !== 'all') {
      let jobStatus = 'New';
      if (job.completedTime) jobStatus = 'Completed';
      else if (job.assignedTechnician) jobStatus = 'Assigned';
      else if (job.isAcknowledged) jobStatus = 'Acknowledged';

      if (jobStatus !== statusFilter) return false;
    }

    // Category filter
    if (categoryFilter !== 'all' && job.category !== categoryFilter) {
      return false;
    }

    // Severity filter
    if (severityFilter !== 'all' && job.severity !== severityFilter) {
      return false;
    }

    return true;
  });

  // Calculate stats (based on filtered results)
  const stats = {
    total: filteredJobRequests.length,
    new: filteredJobRequests.filter(j => !j.isAcknowledged).length,
    pending: filteredJobRequests.filter(j => j.isAcknowledged && !j.assignedTechnician).length,
    acknowledged: filteredJobRequests.filter(j => j.assignedTechnician && !j.completedTime).length,
    completed: filteredJobRequests.filter(j => j.completedTime).length,
  };

  // Count active filters
  const activeFiltersCount = [statusFilter, categoryFilter, severityFilter].filter(f => f !== 'all').length;

  // Reset all filters
  const resetFilters = () => {
    setStatusFilter('all');
    setCategoryFilter('all');
    setSeverityFilter('all');
  };

  const alertsCount = alerts.length;

  return (
    <div className="flex h-full overflow-hidden relative">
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
        className={`bg-[#1C5F62] border-r border-gray-200 transition-all duration-300 flex flex-col relative z-10 h-full ${sidebarCollapsed ? 'w-[60px]' : 'w-[200px]'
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
        <nav className="flex-1 py-4 bg-[rgba(42,131,113,0)]">
          <button
            onClick={() => setActiveView('dashboard')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${activeView === 'dashboard'
              ? 'bg-white/20 border-l-4 border-white text-white'
              : 'text-white/80 hover:bg-white/10 border-l-4 border-transparent'
              }`}
          >
            <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Dashboard</span>}
          </button>
          <button
            onClick={() => onNavigate('assets')}
            className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors border-l-4 border-transparent"
          >
            <Package className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>GFM Assets</span>}
          </button>
          <button
            onClick={() => onNavigate('projects')}
            className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors border-l-4 border-transparent"
          >
            <Briefcase className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Projects</span>}
          </button>
          <button className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors border-l-4 border-transparent">
            <FileText className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>BSM</span>}
          </button>
          <button className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors border-l-4 border-transparent">
            <Database className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>SAP</span>}
          </button>
          <button
            onClick={() => onNavigate('reports')}
            className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors border-l-4 border-transparent"
          >
            <BarChart3 className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Reports</span>}
          </button>
          <button
            onClick={() => setActiveView('profile')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${activeView === 'profile'
              ? 'bg-white/20 border-l-4 border-white text-white'
              : 'text-white/80 hover:bg-white/10 border-l-4 border-transparent'
              }`}
          >
            <UserCircle className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Profile Info</span>}
          </button>
          <button
            onClick={() => setActiveView('settings')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${activeView === 'settings'
              ? 'bg-white/20 border-l-4 border-white text-white'
              : 'text-white/80 hover:bg-white/10 border-l-4 border-transparent'
              }`}
          >
            <Settings2 className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>
        </nav>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full px-4 py-3 flex items-center gap-3 text-white hover:bg-white/10 transition-colors border-t border-white/20"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col relative z-10 h-full">
        {/* Header */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
          <h1 className="text-[#1F3A93] text-2xl">
            {activeView === 'dashboard' && 'Facility Manager Dashboard'}
            {activeView === 'profile' && 'My Profile'}
            {activeView === 'settings' && 'System Settings'}
          </h1>

          <div className="flex items-center gap-3">
            {/* Alerts Bell Icon with Badge */}
            <button
              onClick={() => setAlertsPanelOpen(!alertsPanelOpen)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Bell className="w-6 h-6 text-[#1F3A93]" />
              {alertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                  {alertsCount}
                </span>
              )}
            </button>

            {/* Profile Picture */}
            {/* Profile Picture - Dropdown Enabled */}
            <ProfileDropdown
              onNavigate={(view) => setActiveView(view)}
              trigger={
                <div
                  className="w-10 h-10 rounded-full border-2 border-[#5BA5A8] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                  title={user?.fullName || 'Profile'}
                >
                  {user?.profileImage && user.profileImage.length > 0 ? (
                    <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0A8C9D] to-[#5BA5A8] flex items-center justify-center text-white text-sm font-bold">
                      {user?.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'FM'}
                    </div>
                  )}
                </div>
              }
            />
          </div>
        </div>

        {/* Content Area - FIXED NO SCROLL, FULL WIDTH */}
        <div className="flex-1 overflow-hidden px-4 py-4 flex flex-col">
          {activeView === 'dashboard' ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-5 gap-3 mb-4 flex-shrink-0 overflow-x-auto pb-2 min-w-max lg:min-w-0">
                {/* Total Requests Card */}
                <div className="bg-white rounded-lg p-5 border-l-4 border-gray-400 shadow-sm flex items-center justify-between min-w-[200px]">
                  <div>
                    <p className="text-gray-600 text-xs mb-1 uppercase font-semibold">Total Requests</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <ClipboardList className="w-5 h-5 text-gray-500" />
                  </div>
                </div>

                {/* New Card */}
                <div className="bg-white rounded-lg p-5 border-l-4 border-red-500 shadow-sm flex items-center justify-between min-w-[200px]">
                  <div>
                    <p className="text-gray-600 text-xs mb-1 uppercase font-semibold">New</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.new}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  </div>
                </div>

                {/* Pending Card */}
                <div className="bg-white rounded-lg p-5 border-l-4 border-[#F59E0B] shadow-sm flex items-center justify-between min-w-[200px]">
                  <div>
                    <p className="text-gray-600 text-xs mb-1 uppercase font-semibold">Assigned</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#F59E0B]/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-[#F59E0B]" />
                  </div>
                </div>

                {/* Ongoing Card */}
                <div className="bg-white rounded-lg p-5 border-l-4 border-[#3B82F6] shadow-sm flex items-center justify-between min-w-[200px]">
                  <div>
                    <p className="text-gray-600 text-xs mb-1 uppercase font-semibold">Ongoing</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.acknowledged}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#3B82F6]/10 flex items-center justify-center flex-shrink-0">
                    <Play className="w-5 h-5 text-[#3B82F6]" />
                  </div>
                </div>

                {/* Completed Card */}
                <div className="bg-white rounded-lg p-5 border-l-4 border-[#10B981] shadow-sm flex items-center justify-between min-w-[200px]">
                  <div>
                    <p className="text-gray-600 text-xs mb-1 uppercase font-semibold">Completed</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.completed}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#10B981]/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-[#10B981]" />
                  </div>
                </div>
              </div>

              {/* Job Requests Section */}
              <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-3 flex-shrink-0">
                  <h2 className="text-[#1F3A93] text-xl border-l-4 border-[#2F80ED] pl-3">
                    Job Requests
                  </h2>

                  {/* Filter Button with Badge */}
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-[#0A8C9D] text-[#0A8C9D] rounded-lg hover:bg-[#0A8C9D]/5 transition-colors relative font-medium"
                  >
                    <Filter className="w-4 h-4" />
                    <span>Filters</span>
                    {activeFiltersCount > 0 && (
                      <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                        {activeFiltersCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* Filter Panel */}
                {showFilters && (
                  <div className="bg-[#0A8C9D]/5 border border-[#0A8C9D]/20 rounded-lg p-4 mb-3 flex-shrink-0">
                    <div className="flex items-center gap-4">
                      {/* Status Filter */}
                      <div className="flex-1">
                        <label className="block text-xs text-gray-600 mb-1 font-medium">Status</label>
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-[#0A8C9D] focus:outline-none text-sm bg-white"
                        >
                          <option value="all">All Statuses</option>
                          <option value="New">New</option>
                          <option value="Acknowledged">Acknowledged</option>
                          <option value="Assigned">Assigned</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>

                      {/* Category Filter */}
                      <div className="flex-1">
                        <label className="block text-xs text-gray-600 mb-1 font-medium">Category</label>
                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-[#0A8C9D] focus:outline-none text-sm bg-white"
                        >
                          <option value="all">All Categories</option>
                          <option value="Electrical">Electrical</option>
                          <option value="Plumbing">Plumbing</option>
                          <option value="Mechanical">Mechanical</option>
                          <option value="AC Maintenance">AC Maintenance</option>
                          <option value="Cleaning">Cleaning</option>
                          <option value="Carpentry">Carpentry</option>
                          <option value="Painting">Painting</option>
                          <option value="General Maintenance">General Maintenance</option>
                        </select>
                      </div>

                      {/* Severity Filter */}
                      <div className="flex-1">
                        <label className="block text-xs text-gray-600 mb-1 font-medium">Severity</label>
                        <select
                          value={severityFilter}
                          onChange={(e) => setSeverityFilter(e.target.value)}
                          className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-[#0A8C9D] focus:outline-none text-sm bg-white"
                        >
                          <option value="all">All Severities</option>
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </div>

                      {/* Reset Button */}
                      {activeFiltersCount > 0 && (
                        <div className="flex items-end">
                          <button
                            onClick={resetFilters}
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <X className="w-4 h-4" />
                            Reset
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Active Filters Display */}
                    {activeFiltersCount > 0 && (
                      <div className="mt-3 flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-gray-600 font-medium">Active filters:</span>
                        {statusFilter !== 'all' && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#0A8C9D] text-white rounded text-xs">
                            Status: {statusFilter}
                            <button onClick={() => setStatusFilter('all')} className="hover:bg-white/20 rounded-full p-0.5">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        )}
                        {categoryFilter !== 'all' && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#0A8C9D] text-white rounded text-xs">
                            Category: {categoryFilter}
                            <button onClick={() => setCategoryFilter('all')} className="hover:bg-white/20 rounded-full p-0.5">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        )}
                        {severityFilter !== 'all' && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#0A8C9D] text-white rounded text-xs">
                            Severity: {severityFilter}
                            <button onClick={() => setSeverityFilter('all')} className="hover:bg-white/20 rounded-full p-0.5">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Job Requests Table - SCROLLABLE CONTAINER */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden flex flex-col flex-1 min-h-0">
                  <div className="overflow-x-auto overflow-y-auto flex-1">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm text-gray-700">Job ID</th>
                          <th className="px-4 py-3 text-left text-sm text-gray-700">Name</th>
                          <th className="px-4 py-3 text-left text-sm text-gray-700">Designation</th>
                          <th className="px-4 py-3 text-left text-sm text-gray-700">Category</th>
                          <th className="px-4 py-3 text-left text-sm text-gray-700">Assigned Technician</th>
                          <th className="px-4 py-3 text-left text-sm text-gray-700">Status</th>
                          <th className="px-4 py-3 text-left text-sm text-gray-700">Date Submitted</th>
                          <th className="px-4 py-3 text-left text-sm text-gray-700">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredJobRequests.map((job) => {
                          let status = 'New';
                          if (job.status === 'Closed') status = 'Closed';
                          else if (job.completedTime) status = 'Completed';
                          else if (job.assignedTechnician) status = 'Assigned';
                          else if (job.isAcknowledged) status = 'Acknowledged';

                          const statusColor =
                            status === 'Closed' ? 'bg-gray-100 text-gray-800' :
                              status === 'Completed' ? 'bg-green-100 text-green-800' :
                                status === 'Assigned' ? 'bg-blue-100 text-blue-800' :
                                  status === 'Acknowledged' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-orange-100 text-orange-800';

                          return (
                            <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-4 py-3 text-sm text-gray-900 font-mono">#{job.id.slice(0, 8)}</td>
                              <td className="px-4 py-3 text-sm text-gray-900">{job.requester}</td>
                              <td className="px-4 py-3 text-sm text-gray-600">{job.designation}</td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {job.category || '-'}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {job.assignedTechnician || '-'}
                              </td>
                              <td className="px-4 py-3">
                                <span className={`inline-flex px-2 py-1 rounded-full text-xs ${statusColor}`}>
                                  {status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => onJobClick(job)}
                                  className="bg-[#2F80ED] text-white px-4 py-2 rounded-lg hover:bg-[#1F6FD4] transition-colors text-sm"
                                >
                                  Open Job Card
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
            </>
          ) : activeView === 'profile' ? (
            <div className="flex-1 overflow-y-auto">
              <UserProfile />
            </div>
          ) : activeView === 'settings' ? (
            <div className="flex-1 overflow-y-auto">
              <SettingsView />
            </div>
          ) : null}
        </div>
      </div>

      {/* Collapsible Alerts Panel - Overlay */}
      {alertsPanelOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setAlertsPanelOpen(false)}
          ></div>

          {/* Alerts Panel */}
          <div className="fixed top-0 right-0 w-[320px] h-full bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200 animate-slide-in">
            {/* Header */}
            <div className="h-16 px-5 flex items-center justify-between border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#1F3A93]" />
                <h3 className="text-base text-gray-900 font-medium">Recent Job Alerts</h3>
              </div>
              <button
                onClick={() => setAlertsPanelOpen(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Alerts List - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 space-y-3">
                {alerts.length === 0 ? (
                  <p className="text-center text-gray-500 text-sm py-4">No new alerts</p>
                ) : (
                  alerts.map((alert) => {
                    // Only show job-related alerts
                    let Icon = FileIcon;
                    let iconBg = 'bg-blue-100';
                    let iconColor = 'text-blue-600';
                    let borderColor = 'border-gray-100';
                    let bgColor = '';

                    if (alert.type === 'delayed') {
                      Icon = AlertTriangle;
                      iconBg = 'bg-red-100';
                      iconColor = 'text-red-600';
                      borderColor = 'border-red-200';
                      bgColor = 'bg-red-50/50';
                    } else if (alert.type === 'technician_assigned') {
                      Icon = UserCheck;
                      iconBg = 'bg-purple-100';
                      iconColor = 'text-purple-600';
                    } else if (alert.type === 'job_completed') {
                      Icon = CheckCircle;
                      iconBg = 'bg-green-100';
                      iconColor = 'text-green-600';
                    } else if (alert.type === 'job_ongoing') {
                      Icon = Play;
                      iconBg = 'bg-blue-100';
                      iconColor = 'text-blue-600';
                    } else if (alert.type === 'new_request') {
                      Icon = FileIcon;
                      iconBg = 'bg-blue-100';
                      iconColor = 'text-blue-600';
                    }

                    return (
                      <div
                        key={alert.id}
                        className={`flex gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer border ${borderColor} ${bgColor}`}
                      >
                        <div className={`w-10 h-10 rounded-full ${iconBg} flex items-center justify-center flex-shrink-0`}>
                          <Icon className={`w-5 h-5 ${iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${alert.type === 'delayed' ? 'text-red-900 font-medium' : 'text-gray-900'
                            }`}>
                            {alert.title}
                            {alert.subtitle && (
                              <span className="block font-medium">{alert.subtitle}</span>
                            )}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">{alert.time}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}