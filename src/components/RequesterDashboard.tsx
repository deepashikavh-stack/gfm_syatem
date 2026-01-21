import { useState } from 'react';
import { Menu, X, LayoutDashboard, FileText, BarChart3, Database, Settings, AlertCircle, Star, User, Calendar, Wrench, Package } from 'lucide-react';
import type { JobRequest } from '../App';

interface RequesterDashboardProps {
  jobRequests: JobRequest[];
  onRateService: (jobId: string) => void;
  onNavigate: (view: 'dashboard' | 'requesterDashboard' | 'assets') => void;
}

export function RequesterDashboard({ jobRequests, onRateService, onNavigate }: RequesterDashboardProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState('completed');

  // Filter only closed jobs
  const completedJobs = jobRequests.filter(job => job.status === 'Closed');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-requests', label: 'My Requests', icon: FileText },
    { id: 'completed', label: 'Completed Jobs', icon: Star },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'sap', label: 'SAP Integration', icon: Database },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-[900px] bg-gray-50 overflow-hidden">
      {/* Left Sidebar */}
      <div
        className={`bg-white border-r border-gray-200 transition-all duration-300 flex-shrink-0 ${
          isSidebarCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Logo/Header */}
        <div className="h-16 border-b border-gray-200 flex items-center justify-between px-4 bg-gradient-to-r from-[#0A8C9D] to-[#5BA5A8]">
          {!isSidebarCollapsed && (
            <span className="text-white">Requester Portal</span>
          )}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            {isSidebarCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="p-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            const isDisabled = item.id === 'sap';

            return (
              <button
                key={item.id}
                onClick={() => !isDisabled && setActiveMenu(item.id)}
                disabled={isDisabled}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                  isActive
                    ? 'bg-[#5BA5A8] text-white'
                    : isDisabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-700 hover:bg-gray-100'
                } ${isSidebarCollapsed ? 'justify-center' : ''}`}
                title={isSidebarCollapsed ? item.label : ''}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!isSidebarCollapsed && (
                  <span className="text-sm">
                    {item.label}
                    {isDisabled && ' (Coming Soon)'}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Back to Manager Dashboard */}
        {!isSidebarCollapsed && (
          <div className="absolute bottom-4 left-4 right-4">
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors text-sm"
            >
              ← Manager Dashboard
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
          <h1 className="text-[#1F3A93] text-2xl">My Completed Requests</h1>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0A8C9D] to-[#5BA5A8] flex items-center justify-center text-white">
              <User className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Notification Banner */}
        {completedJobs.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-teal-50 border-b border-blue-200 px-6 py-3 flex items-center gap-3 flex-shrink-0">
            <AlertCircle className="w-5 h-5 text-[#0A8C9D]" />
            <p className="text-gray-900">
              Your job has been completed. Please share your feedback.
            </p>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="p-6">
            {/* Stats Summary */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Total Completed</p>
                <p className="text-2xl text-[#0A8C9D]">{completedJobs.length}</p>
              </div>
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Pending Feedback</p>
                <p className="text-2xl text-orange-500">{completedJobs.length}</p>
              </div>
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Rated</p>
                <p className="text-2xl text-green-600">0</p>
              </div>
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Average Rating</p>
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <p className="text-2xl text-gray-900">--</p>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Job List */}
          <div className="flex-1 px-6 pb-6 overflow-y-auto">
            {completedJobs.length === 0 ? (
              <div className="bg-white rounded-lg p-12 text-center border border-gray-200">
                <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No completed jobs yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg text-gray-900">{job.title}</h3>
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            Closed
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">Job ID: #{job.id}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-gray-500 mt-1" />
                        <div>
                          <p className="text-xs text-gray-500">Category</p>
                          <p className="text-sm text-gray-900">{job.category}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <User className="w-4 h-4 text-gray-500 mt-1" />
                        <div>
                          <p className="text-xs text-gray-500">Assigned Technician</p>
                          <p className="text-sm text-gray-900">{job.assignedTechnician || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-gray-500 mt-1" />
                        <div>
                          <p className="text-xs text-gray-500">Completion Date</p>
                          <p className="text-sm text-gray-900">
                            {job.completedTime || new Date().toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-4">
                      <Package className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-xs text-gray-500">Assets Used</p>
                        <p className="text-sm text-gray-900">Light Bulb, Ladder, Electrical Tools</p>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <button
                        onClick={() => onRateService(job.id)}
                        className="w-full bg-gradient-to-r from-[#0A8C9D] to-[#5BA5A8] text-white py-3 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                      >
                        <Star className="w-5 h-5" />
                        Rate Service
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}