import { useState, useEffect } from 'react'; // ensure useEffect imported
import {
  Menu, X, ChevronDown, Package, LayoutDashboard, Clock, Star, Bell, Home, Settings2, LogOut,
  FileText, LayoutTemplate, MapPin, Grid, Layers, BarChart3, UserCircle, Briefcase,
  ChevronRight, Filter, Wrench, MessageSquare, Database, AlertCircle, Calendar, ArrowLeft, User
} from 'lucide-react'; // Ensure Clock and Bell imported
import type { JobRequest } from '../App';
import { ProfileDropdown } from './ProfileDropdown';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from './UserProfile';
import { SettingsView } from './SettingsView';
import { RequesterReportsView } from './requester/RequesterReportsView';
import { notificationService, Notification } from '../services/notificationService';
import { format } from 'date-fns';

interface RequesterDashboardProps {
  jobRequests: JobRequest[];
  initialView?: string;
  onRateService: (jobId: string) => void;
  onNavigate: (view: string) => void;
  onJobClick: (job: JobRequest) => void;
}

export function RequesterDashboard({ jobRequests, onRateService, onNavigate, onJobClick, initialView = 'dashboard' }: RequesterDashboardProps) {
  const { user } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [filterType, setFilterType] = useState<'all' | 'completed' | 'pending_feedback'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Notification State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadNotifications();

      // Subscribe to realtime notifications
      const channel = notificationService.subscribeToNotifications(user.id, () => {
        loadNotifications();
      });

      return () => {
        channel.unsubscribe();
      };
    }
  }, [user?.id]);

  const loadNotifications = async () => {
    if (!user?.id) return;
    try {
      const data = await notificationService.getNotifications(user.id);
      const count = await notificationService.getUnreadCount(user.id);
      setNotifications(data);
      setUnreadCount(count);
    } catch (err) {
      console.error("Failed to load notifications", err);
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.is_read) {
      await notificationService.markAsRead(notification.id);
      loadNotifications();
    }
    // Navigate to job details or close dropdown
    if (notification.job_id) {
      const job = jobRequests.find(j => j.id === notification.job_id);
      if (job) onJobClick(job);
    }
    setShowNotifications(false);
  };

  // Filter only closed jobs
  const completedJobs = jobRequests.filter(job => job.status === 'Closed');
  const ratedJobs = completedJobs.filter(job => job.feedback);
  const pendingFeedbackJobs = completedJobs.filter(job => !job.feedback);

  // Calculate average rating
  const averageRating = ratedJobs.length > 0
    ? (ratedJobs.reduce((acc, job) => acc + (job.feedback?.overallSatisfaction || 0), 0) / ratedJobs.length).toFixed(1)
    : '--';
  const allRequestedJobs = jobRequests;

  const displayJobs = jobRequests.filter(job => {
    // Stats card filters
    if (filterType === 'completed' && job.status !== 'Closed') return false;
    if (filterType === 'pending_feedback' && (job.status !== 'Closed' || job.feedback)) return false;

    // Status dropdown filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'Acknowledged' && !job.isAcknowledged) return false;
      if (statusFilter === 'Delayed' && !job.isDelayed) return false;
      if (statusFilter !== 'Acknowledged' && statusFilter !== 'Delayed' && job.status !== statusFilter) return false;
    }
    // Severity filter
    if (severityFilter !== 'all' && job.severity !== severityFilter) return false;

    // Date range filter
    if (startDate || endDate) {
      const jobDate = new Date(job.timestamp).getTime();
      if (startDate) {
        const start = new Date(startDate).setHours(0, 0, 0, 0);
        if (jobDate < start) return false;
      }
      if (endDate) {
        const end = new Date(endDate).setHours(23, 59, 59, 999);
        if (jobDate > end) return false;
      }
    }

    return true;
  });

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile Info', icon: UserCircle },
    { id: 'settings', label: 'Settings', icon: Settings2 },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'sap', label: 'SAP Integration', icon: Database },
  ];

  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
      {/* Left Sidebar */}
      <div
        className={`bg-white border-r border-gray-200 transition-all duration-300 flex-shrink-0 flex flex-col ${isSidebarCollapsed ? 'w-16' : 'w-64'
          }`}
      >
        {/* Logo/Header */}
        <div className="h-16 border-b border-gray-200 flex items-center justify-between px-4 bg-gradient-to-r from-[#0A8C9D] to-[#5BA5A8] flex-shrink-0">
          {!isSidebarCollapsed && (
            <span className="text-white font-medium">Requester Portal</span>
          )}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            {isSidebarCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="p-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            const isDisabled = item.id === 'sap';

            return (
              <button
                key={item.id}
                onClick={() => !isDisabled && setActiveMenu(item.id)}
                disabled={isDisabled}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${isActive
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

        {/* Back to GFM Submission */}
        <div className={`mt-auto p-2 border-t border-gray-100 ${isSidebarCollapsed ? 'flex justify-center' : ''}`}>
          <button
            onClick={() => onNavigate('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors text-sm ${isSidebarCollapsed ? 'justify-center' : ''}`}
            title="Back to GFM"
          >
            <ArrowLeft className="w-5 h-5 flex-shrink-0" />
            {!isSidebarCollapsed && <span>Back to GFM</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
          <h1 className="text-[#1F3A93] text-2xl">
            {activeMenu === 'dashboard' && 'Service Dashboard'}
            {activeMenu === 'profile' && 'My Profile'}
            {activeMenu === 'settings' && 'System Settings'}
            {activeMenu === 'reports' && 'Service Reports'}
          </h1>
          <div className="flex items-center gap-4 relative">
            {/* Notification Bell */}
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Bell className="w-6 h-6 text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute top-full right-0 mt-2 w-[600px] bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                  <h3 className="font-semibold text-gray-900">Notifications</h3>
                  <button
                    onClick={loadNotifications}
                    className="text-xs text-[#0A8C9D] hover:underline"
                  >
                    Refresh
                  </button>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                      <p className="text-sm">No notifications</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-50">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.is_read ? 'bg-blue-50/30' : ''}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!notification.is_read ? 'bg-[#0A8C9D]' : 'bg-gray-200'}`} />
                            <div>
                              <p className={`text-sm ${!notification.is_read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                                {notification.title}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                {notification.message}
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                <Clock className="w-3 h-3 text-gray-400" />
                                <p className="text-xs text-gray-400 font-medium">
                                  {new Date(notification.created_at).toLocaleDateString()} at {new Date(notification.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Backdrop for closing notifications */}
            {showNotifications && (
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowNotifications(false)}
              />
            )}

            <ProfileDropdown
              onNavigate={(view) => {
                if (view === 'profile' || view === 'settings' || view === 'dashboard') {
                  setActiveMenu(view);
                } else {
                  onNavigate(view);
                }
              }}
              trigger={
                <div className="w-10 h-10 rounded-full border-2 border-[#5BA5A8] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity">
                  {user?.profileImage ? (
                    <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0A8C9D] to-[#5BA5A8] flex items-center justify-center text-white">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </div>
              }
            />
          </div>
        </div>

        {/* Notification Banner */}
        {activeMenu === 'dashboard' && completedJobs.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-teal-50 border-b border-blue-200 px-6 py-3 flex items-center gap-3 flex-shrink-0">
            <AlertCircle className="w-5 h-5 text-[#0A8C9D]" />
            <p className="text-gray-900">
              Your job has been completed. Please share your feedback.
            </p>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {activeMenu === 'dashboard' ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="p-6 overflow-y-auto">
                {/* Stats Summary */}
                <div className="grid grid-cols-1 gap-6 mb-6">
                  <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div
                      onClick={() => {
                        setFilterType('all');
                        setStatusFilter('all');
                      }}
                      className={`bg-white rounded-lg p-4 border transition-all cursor-pointer hover:shadow-md ${filterType === 'all' && statusFilter === 'all' ? 'border-[#0A8C9D] ring-2 ring-[#0A8C9D]/10' : 'border-gray-200'}`}
                    >
                      <p className="text-xs text-gray-500 mb-1 uppercase font-bold tracking-wider">Total Requested</p>
                      <p className="text-2xl text-[#0A8C9D] font-bold">{allRequestedJobs.length}</p>
                    </div>
                    <div
                      onClick={() => setFilterType('completed')}
                      className={`bg-white rounded-lg p-4 border transition-all cursor-pointer hover:shadow-md ${filterType === 'completed' ? 'border-green-500 ring-2 ring-green-100' : 'border-gray-200'}`}
                    >
                      <p className="text-xs text-gray-500 mb-1 uppercase font-bold tracking-wider">Completed</p>
                      <p className="text-2xl text-green-600 font-bold">{completedJobs.length}</p>
                    </div>
                    <div
                      onClick={() => {
                        setFilterType('pending_feedback');
                        setStatusFilter('all');
                      }}
                      className={`bg-white rounded-lg p-4 border transition-all cursor-pointer hover:shadow-md ${filterType === 'pending_feedback' ? 'border-orange-500 ring-2 ring-orange-100' : 'border-gray-200'}`}
                    >
                      <p className="text-xs text-gray-500 mb-1 uppercase font-bold tracking-wider">Pending Feedback</p>
                      <p className="text-2xl text-orange-500 font-bold">{pendingFeedbackJobs.length}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-xs text-gray-500 mb-1 uppercase font-bold tracking-wider">Avg Rating</p>
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                        <p className="text-2xl text-gray-900 font-bold">{averageRating}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Job List Title & Filter */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-1 bg-[#0A8C9D] rounded-full"></div>
                    <h2 className="text-xl font-bold text-gray-800 tracking-tight">
                      {filterType === 'all' ? 'Your Job Requests' :
                        filterType === 'completed' ? 'Completed Jobs' : 'Pending Feedback'}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-gray-400" />
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#0A8C9D]/10 focus:border-[#0A8C9D] transition-all"
                      >
                        <option value="all">All Statuses</option>
                        <option value="Acknowledged">Acknowledged</option>
                        <option value="In Progress">Ongoing</option>
                        <option value="Completed">Completed</option>
                        <option value="Closed">Closed</option>
                        <option value="Delayed">Delayed</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-gray-400" />
                      <select
                        value={severityFilter}
                        onChange={(e) => setSeverityFilter(e.target.value)}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#0A8C9D]/10 focus:border-[#0A8C9D] transition-all"
                      >
                        <option value="all">All Severities</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 border-l border-gray-200 pl-3">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-600 focus:outline-none focus:border-[#0A8C9D]"
                        placeholder="Start Date"
                      />
                      <span className="text-gray-400 text-xs">to</span>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-600 focus:outline-none focus:border-[#0A8C9D]"
                        placeholder="End Date"
                      />
                    </div>

                    {(statusFilter !== 'all' || severityFilter !== 'all' || startDate || endDate) && (
                      <button
                        onClick={() => {
                          setStatusFilter('all');
                          setSeverityFilter('all');
                          setStartDate('');
                          setEndDate('');
                        }}
                        className="text-xs text-red-500 font-bold uppercase hover:underline ml-2"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                {/* Scrollable Job List */}
                {displayJobs.length === 0 ? (
                  <div className="bg-white rounded-lg p-12 text-center border border-gray-200">
                    <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">
                      {filterType === 'all' ? 'You haven\'t made any requests yet.' : 'No completed jobs yet.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 pb-6 px-1">
                    {displayJobs.map((job) => {
                      return (
                        <div
                          key={job.id}
                          onClick={() => onJobClick(job)}
                          className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-all cursor-pointer"
                        >
                          <div className="space-y-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-1">
                                <div className="flex items-center gap-3">
                                  <span className="text-xs font-bold text-gray-400 font-mono">ID: #{job.id.slice(0, 8)}</span>
                                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-tight ${job.status === 'Closed' ? 'bg-gray-100 text-gray-800' :
                                    job.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                      job.status === 'In Progress' || job.status === 'Assigned' ? 'bg-blue-100 text-blue-800' :
                                        'bg-orange-100 text-orange-800'
                                    }`}>
                                    {job.status}
                                  </span>
                                </div>
                                <p className="text-sm font-semibold text-gray-500">
                                  Requested: {new Date(job.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                </p>
                              </div>
                              <ChevronDown className="w-4 h-4 text-gray-400" />
                            </div>

                            <div className="flex flex-col gap-2">
                              <h3 className="text-lg text-gray-900 font-bold">{job.title}</h3>
                              <p className="text-gray-600 line-clamp-2 text-sm">
                                {job.description}
                              </p>
                            </div>

                            {job.status === 'Closed' && !job.feedback && (
                              <div className="pt-2" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => onRateService(job.id)}
                                  className="w-full bg-gradient-to-r from-[#0A8C9D] to-[#5BA5A8] text-white py-2.5 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-sm font-medium"
                                >
                                  <Star className="w-4 h-4" />
                                  Rate Service
                                </button>
                              </div>
                            )}

                            {job.feedback && (
                              <div className="pt-2 border-t border-gray-100 mt-2">
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-3.5 h-3.5 ${i < job.feedback!.overallSatisfaction ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-xs font-bold text-gray-900">Rated {job.feedback.overallSatisfaction}/5</span>
                                </div>
                                {job.feedback.comments && (
                                  <p className="text-xs text-gray-500 italic line-clamp-1">"{job.feedback.comments}"</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : activeMenu === 'profile' ? (
            <div className="flex-1 overflow-y-auto">
              <UserProfile />
            </div>
          ) : activeMenu === 'settings' ? (
            <div className="flex-1 overflow-y-auto">
              <SettingsView />
            </div>
          ) : activeMenu === 'reports' ? (
            <div className="flex-1 overflow-y-auto">
              <RequesterReportsView jobRequests={jobRequests} />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <LayoutDashboard className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Module coming soon</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}