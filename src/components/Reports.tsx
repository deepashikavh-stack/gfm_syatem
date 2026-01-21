import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BarChart3,
  TrendingUp,
  Star,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Filter,
  Download,
  Users,
  ClipboardList,
  X,
  Zap,
  Activity
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ComposedChart
} from 'recharts';
import type { JobRequest } from '../App';

interface ReportsProps {
  jobRequests: JobRequest[];
  onNavigate: (view: 'dashboard' | 'assets' | 'reports') => void;
}

export function Reports({ jobRequests, onNavigate }: ReportsProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [timePeriod, setTimePeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDetailType, setSelectedDetailType] = useState<'pending' | 'ongoing' | 'completed' | null>(null);

  // Calculate Job Statistics
  const pendingJobs = jobRequests.filter(j => !j.isAcknowledged).length;
  const ongoingJobs = jobRequests.filter(j => j.isAcknowledged && !j.completedTime).length;
  const completedJobs = jobRequests.filter(j => j.completedTime).length;
  const delayedJobs = jobRequests.filter(j => j.isDelayed && j.completedTime).length;
  const totalJobs = jobRequests.length;

  // Customer Satisfaction Mock Data (since we don't have real ratings yet)
  const mockRatings = [
    { jobId: '001', rating: 5 },
    { jobId: '002', rating: 4 },
    { jobId: '003', rating: 5 },
    { jobId: '004', rating: 3 },
    { jobId: '005', rating: 4 },
    { jobId: '006', rating: 5 },
    { jobId: '007', rating: 5 },
    { jobId: '008', rating: 4 },
  ];

  const averageRating = mockRatings.length > 0
    ? (mockRatings.reduce((sum, r) => sum + r.rating, 0) / mockRatings.length).toFixed(1)
    : '0.0';
  const feedbackCount = mockRatings.length;

  // New Performance Metrics Calculations
  const onTimeJobs = jobRequests.filter(j => j.completedTime && !j.isDelayed).length;
  const onTimeCompletionRate = completedJobs > 0 ? ((onTimeJobs / completedJobs) * 100) : 0;
  const delayedJobsRate = completedJobs > 0 ? ((delayedJobs / completedJobs) * 100) : 0;
  
  // Calculate average delay duration (mock data - in hours)
  const avgDelayHours = delayedJobs > 0 ? 18 : 0; // Mock average
  const avgDelayDays = (avgDelayHours / 24).toFixed(1);
  
  // Repeat delays by category
  const repeatDelaysByCategory = [
    { name: 'Electrical', delays: 3 },
    { name: 'Plumbing', delays: 5 },
    { name: 'AC Maintenance', delays: 2 },
    { name: 'Mechanical', delays: 1 },
  ];

  // Repeat delays by technician
  const repeatDelaysByTechnician = [
    { name: 'John Smith', delays: 4 },
    { name: 'Sarah Johnson', delays: 3 },
    { name: 'Mike Chen', delays: 2 },
    { name: 'Ahmed Ali', delays: 2 },
  ];

  // Get indicator color for on-time completion rate
  const getCompletionRateColor = (rate: number) => {
    if (rate >= 90) return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-500' };
    if (rate >= 75) return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-500' };
    return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-500' };
  };

  const completionRateColor = getCompletionRateColor(onTimeCompletionRate);

  // Data for charts based on time period
  const getChartData = () => {
    if (timePeriod === 'daily') {
      return [
        { name: 'Mon', pending: 3, ongoing: 5, completed: 8 },
        { name: 'Tue', pending: 2, ongoing: 6, completed: 10 },
        { name: 'Wed', pending: 4, ongoing: 4, completed: 7 },
        { name: 'Thu', pending: 2, ongoing: 7, completed: 9 },
        { name: 'Fri', pending: 3, ongoing: 5, completed: 11 },
        { name: 'Sat', pending: 1, ongoing: 3, completed: 6 },
        { name: 'Sun', pending: 1, ongoing: 2, completed: 4 },
      ];
    } else if (timePeriod === 'weekly') {
      return [
        { name: 'Week 1', pending: 12, ongoing: 15, completed: 25 },
        { name: 'Week 2', pending: 10, ongoing: 18, completed: 28 },
        { name: 'Week 3', pending: 8, ongoing: 20, completed: 32 },
        { name: 'Week 4', pending: 6, ongoing: 16, completed: 35 },
      ];
    } else {
      return [
        { name: 'Jan', pending: 45, ongoing: 60, completed: 120 },
        { name: 'Feb', pending: 40, ongoing: 55, completed: 115 },
        { name: 'Mar', pending: 38, ongoing: 62, completed: 125 },
        { name: 'Apr', pending: 42, ongoing: 58, completed: 130 },
        { name: 'May', pending: 35, ongoing: 65, completed: 140 },
        { name: 'Jun', pending: 30, ongoing: 70, completed: 145 },
      ];
    }
  };

  // Pie chart data
  const pieData = [
    { name: 'Pending', value: pendingJobs, color: '#F59E0B' },
    { name: 'Ongoing', value: ongoingJobs, color: '#3B82F6' },
    { name: 'Completed', value: completedJobs, color: '#10B981' },
  ];

  // Category distribution data
  const categoryData = [
    { name: 'Electrical', value: jobRequests.filter(j => j.category === 'Electrical').length },
    { name: 'Plumbing', value: jobRequests.filter(j => j.category === 'Plumbing').length },
    { name: 'Mechanical', value: jobRequests.filter(j => j.category === 'Mechanical').length },
    { name: 'AC Maintenance', value: jobRequests.filter(j => j.category === 'AC Maintenance').length },
  ];

  // Severity distribution data
  const severityData = [
    { name: 'Low', value: jobRequests.filter(j => j.severity === 'Low').length, color: '#10B981' },
    { name: 'Medium', value: jobRequests.filter(j => j.severity === 'Medium').length, color: '#F59E0B' },
    { name: 'High', value: jobRequests.filter(j => j.severity === 'High').length, color: '#F97316' },
    { name: 'Critical', value: jobRequests.filter(j => j.severity === 'Critical').length, color: '#EF4444' },
  ];

  // Rating distribution
  const ratingDistribution = [
    { name: '5 Stars', value: mockRatings.filter(r => r.rating === 5).length, color: '#10B981' },
    { name: '4 Stars', value: mockRatings.filter(r => r.rating === 4).length, color: '#84CC16' },
    { name: '3 Stars', value: mockRatings.filter(r => r.rating === 3).length, color: '#F59E0B' },
    { name: '2 Stars', value: mockRatings.filter(r => r.rating === 2).length, color: '#F97316' },
    { name: '1 Star', value: mockRatings.filter(r => r.rating === 1).length, color: '#EF4444' },
  ];

  // Performance Metrics for Radar Chart
  const performanceData = [
    { subject: 'Response Time', A: 85, fullMark: 100 },
    { subject: 'Quality', A: 92, fullMark: 100 },
    { subject: 'Customer Sat', A: 88, fullMark: 100 },
    { subject: 'Completion Rate', A: 95, fullMark: 100 },
  ];

  // Performance Metrics with colors for stacked bar
  const performanceMetricsData = [
    { name: 'Response Time', value: 85, color: '#8B5CF6', fill: '#8B5CF6' },
    { name: 'Quality', value: 92, color: '#EC4899', fill: '#EC4899' },
    { name: 'Customer Sat', value: 88, color: '#10B981', fill: '#10B981' },
    { name: 'Completion', value: 95, color: '#3B82F6', fill: '#3B82F6' },
  ];

  // Enhanced trend data for composed chart
  const enhancedTrendData = getChartData().map(item => ({
    ...item,
    total: item.pending + item.ongoing + item.completed,
    efficiency: Math.round((item.completed / (item.pending + item.ongoing + item.completed)) * 100)
  }));

  const handleDrillDown = (type: 'pending' | 'ongoing' | 'completed') => {
    setSelectedDetailType(type);
    setShowDetailModal(true);
  };

  const getFilteredJobs = () => {
    if (selectedDetailType === 'pending') {
      return jobRequests.filter(j => !j.isAcknowledged);
    } else if (selectedDetailType === 'ongoing') {
      return jobRequests.filter(j => j.isAcknowledged && !j.completedTime);
    } else if (selectedDetailType === 'completed') {
      return jobRequests.filter(j => j.completedTime);
    }
    return [];
  };

  return (
    <div className="flex h-[900px] overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <div
        className={`bg-[#5BA5A8] border-r border-gray-200 transition-all duration-300 flex flex-col h-full ${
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
            <ClipboardList className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Dashboard</span>}
          </button>
          <button
            onClick={() => onNavigate('assets')}
            className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors"
          >
            <Users className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>GFM Assets</span>}
          </button>
          <button className="w-full px-4 py-3 flex items-center gap-3 bg-white/20 border-l-4 border-white text-white">
            <BarChart3 className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Reports</span>}
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
          <h1 className="text-[#1F3A93] text-2xl">Reports & Analytics</h1>
          
          {/* Time Period Filters */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTimePeriod('daily')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                timePeriod === 'daily'
                  ? 'bg-[#0A8C9D] text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setTimePeriod('weekly')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                timePeriod === 'weekly'
                  ? 'bg-[#0A8C9D] text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setTimePeriod('monthly')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                timePeriod === 'monthly'
                  ? 'bg-[#0A8C9D] text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Monthly
            </button>
            <button className="ml-4 px-4 py-2 bg-[#5BA5A8] text-white rounded-lg text-sm hover:bg-[#4A9B9E] transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Job Statistics Cards */}
            <div className="grid grid-cols-5 gap-4">
              <div className="bg-white rounded-xl p-5 shadow-md border-l-4 border-[#5BA5A8]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-gray-600">Total Jobs</h3>
                  <ClipboardList className="w-5 h-5 text-[#5BA5A8]" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{totalJobs}</p>
                <p className="text-xs text-gray-500 mt-1">All time</p>
              </div>

              <div
                onClick={() => handleDrillDown('pending')}
                className="bg-white rounded-xl p-5 shadow-md border-l-4 border-[#F59E0B] cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-gray-600">Pending</h3>
                  <AlertCircle className="w-5 h-5 text-[#F59E0B]" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{pendingJobs}</p>
                <p className="text-xs text-[#F59E0B] mt-1">Click for details</p>
              </div>

              <div
                onClick={() => handleDrillDown('ongoing')}
                className="bg-white rounded-xl p-5 shadow-md border-l-4 border-[#3B82F6] cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-gray-600">Ongoing</h3>
                  <Clock className="w-5 h-5 text-[#3B82F6]" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{ongoingJobs}</p>
                <p className="text-xs text-[#3B82F6] mt-1">Click for details</p>
              </div>

              <div
                onClick={() => handleDrillDown('completed')}
                className="bg-white rounded-xl p-5 shadow-md border-l-4 border-[#10B981] cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-gray-600">Completed</h3>
                  <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{completedJobs}</p>
                <p className="text-xs text-[#10B981] mt-1">Click for details</p>
              </div>

              <div className="bg-white rounded-xl p-5 shadow-md border-l-4 border-[#EF4444]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-gray-600">Delayed</h3>
                  <AlertCircle className="w-5 h-5 text-[#EF4444]" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{delayedJobs}</p>
                <p className="text-xs text-red-600 mt-1">Completed late</p>
              </div>
            </div>

            {/* Customer Satisfaction Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 shadow-md border border-yellow-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                    <Star className="w-6 h-6 text-white fill-white" />
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-600">Average Rating</h3>
                    <p className="text-4xl font-bold text-gray-900">{averageRating}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        star <= Math.round(parseFloat(averageRating))
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-2">Based on customer feedback</p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-teal-50 rounded-xl p-6 shadow-md border border-blue-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-[#0A8C9D] rounded-full flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-600">Feedback Submissions</h3>
                    <p className="text-4xl font-bold text-gray-900">{feedbackCount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-xs text-green-600 font-medium">+12% from last period</span>
                </div>
              </div>
            </div>

            {/* NEW: Performance Metrics - 4 Cards in a Row */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#0A8C9D]" />
                Performance Metrics
              </h2>
              <div className="grid grid-cols-4 gap-4">
                {/* 1. On-Time Completion Rate */}
                <div className={`bg-white rounded-xl p-5 shadow-md border-l-4 ${completionRateColor.border}`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm text-gray-600">On-Time Completion Rate</h3>
                    <CheckCircle2 className={`w-5 h-5 ${completionRateColor.text}`} />
                  </div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <p className="text-3xl font-bold text-gray-900">{onTimeCompletionRate.toFixed(1)}%</p>
                    <span className={`px-2 py-1 rounded-full text-xs ${completionRateColor.bg} ${completionRateColor.text} font-medium`}>
                      {onTimeCompletionRate >= 90 ? 'Excellent' : onTimeCompletionRate >= 75 ? 'Good' : 'Needs Improvement'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">Jobs completed within promised date</p>
                  <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${onTimeCompletionRate >= 90 ? 'bg-green-500' : onTimeCompletionRate >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${onTimeCompletionRate}%` }}
                    ></div>
                  </div>
                </div>

                {/* 2. Delayed Jobs Rate */}
                <div className="bg-white rounded-xl p-5 shadow-md border-l-4 border-red-500">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm text-gray-600">Delayed Jobs Rate</h3>
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <p className="text-3xl font-bold text-gray-900">{delayedJobsRate.toFixed(1)}%</p>
                    <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-800 font-medium">
                      {delayedJobs} jobs
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">Jobs completed after due date</p>
                  <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-red-500"
                      style={{ width: `${delayedJobsRate}%` }}
                    ></div>
                  </div>
                </div>

                {/* 3. Avg Delay Duration */}
                <div className="bg-white rounded-xl p-5 shadow-md border-l-4 border-orange-500">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm text-gray-600">Avg Delay Duration</h3>
                    <Clock className="w-5 h-5 text-orange-600" />
                  </div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <p className="text-3xl font-bold text-gray-900">{avgDelayDays}</p>
                    <span className="text-base text-gray-600 font-medium">days</span>
                  </div>
                  <p className="text-xs text-gray-500">Average delay per delayed job</p>
                  <p className="text-xs text-orange-600 mt-2 font-medium">~{avgDelayHours} hours total</p>
                </div>

                {/* 4. Repeat Delays */}
                <div className="bg-white rounded-xl p-5 shadow-md border-l-4 border-purple-500">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm text-gray-600">Repeat Delays</h3>
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="space-y-2">
                    {/* Top Category */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-700 font-medium">By Category (Top)</span>
                      </div>
                      <div className="space-y-1">
                        {repeatDelaysByCategory.slice(0, 2).map((item) => (
                          <div key={item.name} className="flex items-center justify-between text-xs">
                            <span className="text-gray-600">{item.name}</span>
                            <span className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded font-medium">
                              {item.delays}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Technician */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-700 font-medium">By Technician (Top)</span>
                      </div>
                      <div className="text-xs text-gray-600">
                        {repeatDelaysByTechnician[0].name}: <span className="font-medium text-purple-800">{repeatDelaysByTechnician[0].delays}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-2 gap-4">
              {/* Job Status Over Time - Enhanced Gradient Bar Chart */}
              <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 rounded-xl p-6 shadow-lg border border-purple-200">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-5 h-5 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Job Status Trend ({timePeriod})
                  </h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getChartData()}>
                    <defs>
                      <linearGradient id="colorPending" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#FCD34D" stopOpacity={0.9}/>
                      </linearGradient>
                      <linearGradient id="colorOngoing" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#60A5FA" stopOpacity={0.9}/>
                      </linearGradient>
                      <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#34D399" stopOpacity={0.9}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                    <XAxis dataKey="name" stroke="#6B7280" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E5E7EB'
                      }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '13px' }} />
                    <Bar dataKey="pending" fill="url(#colorPending)" name="Pending" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="ongoing" fill="url(#colorOngoing)" name="Ongoing" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="completed" fill="url(#colorCompleted)" name="Completed" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Job Status Distribution - Enhanced Donut Chart */}
              <div className="bg-gradient-to-br from-cyan-50 via-teal-50 to-emerald-50 rounded-xl p-6 shadow-lg border border-cyan-200">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-cyan-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Current Job Status Distribution
                  </h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <defs>
                      <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
                      </filter>
                    </defs>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      fill="#8884d8"
                      dataKey="value"
                      paddingAngle={2}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} filter="url(#shadow)" />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E5E7EB'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-2 gap-4">
              {/* Category Distribution - Enhanced Horizontal Bar */}
              <div className="bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 rounded-xl p-6 shadow-lg border border-indigo-200">
                <div className="flex items-center gap-2 mb-4">
                  <ClipboardList className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Jobs by Category
                  </h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData} layout="vertical">
                    <defs>
                      <linearGradient id="colorCategory" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#818CF8" stopOpacity={0.9}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                    <XAxis type="number" stroke="#6B7280" style={{ fontSize: '12px' }} />
                    <YAxis dataKey="name" type="category" stroke="#6B7280" width={120} style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E5E7EB'
                      }} 
                    />
                    <Bar dataKey="value" fill="url(#colorCategory)" name="Jobs" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Severity Distribution - Enhanced Donut */}
              <div className="bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 rounded-xl p-6 shadow-lg border border-rose-200">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Jobs by Severity Level
                  </h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={severityData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      fill="#8884d8"
                      dataKey="value"
                      paddingAngle={3}
                    >
                      {severityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} filter="url(#shadow)" />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E5E7EB'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Charts Row 3 */}
            <div className="grid grid-cols-2 gap-4">
              {/* Completion Trend - Area Chart */}
              <div className="bg-white rounded-xl p-6 shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Completion Trend
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={getChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="name" stroke="#6B7280" />
                    <YAxis stroke="#6B7280" />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="completed"
                      stroke="#10B981"
                      fill="#10B981"
                      fillOpacity={0.3}
                      name="Completed Jobs"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Rating Distribution */}
              <div className="bg-white rounded-xl p-6 shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Customer Ratings Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ratingDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="name" stroke="#6B7280" />
                    <YAxis stroke="#6B7280" />
                    <Tooltip />
                    <Bar dataKey="value" fill="#F59E0B" name="Ratings">
                      {ratingDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Charts Row 4 */}
            <div className="grid grid-cols-2 gap-4">
              {/* Performance Metrics - Colorful Horizontal Bars */}
              <div className="bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 rounded-xl p-6 shadow-lg border border-violet-200">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-violet-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Performance Metrics
                  </h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={performanceMetricsData} layout="vertical">
                    <defs>
                      <linearGradient id="grad1" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#A78BFA" stopOpacity={0.9}/>
                      </linearGradient>
                      <linearGradient id="grad2" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#EC4899" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#F472B6" stopOpacity={0.9}/>
                      </linearGradient>
                      <linearGradient id="grad3" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#FCD34D" stopOpacity={0.9}/>
                      </linearGradient>
                      <linearGradient id="grad4" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#34D399" stopOpacity={0.9}/>
                      </linearGradient>
                      <linearGradient id="grad5" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#60A5FA" stopOpacity={0.9}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                    <XAxis type="number" domain={[0, 100]} stroke="#6B7280" style={{ fontSize: '12px' }} />
                    <YAxis dataKey="name" type="category" stroke="#6B7280" width={110} style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E5E7EB'
                      }} 
                    />
                    <Bar dataKey="value" name="Score" radius={[0, 8, 8, 0]}>
                      <Cell fill="url(#grad1)" />
                      <Cell fill="url(#grad2)" />
                      <Cell fill="url(#grad3)" />
                      <Cell fill="url(#grad4)" />
                      <Cell fill="url(#grad5)" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Enhanced Trend - Composed Chart */}
              <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 rounded-xl p-6 shadow-lg border border-emerald-200">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Enhanced Trend Analysis
                  </h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={enhancedTrendData}>
                    <defs>
                      <linearGradient id="trendPending" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#FCD34D" stopOpacity={0.8}/>
                      </linearGradient>
                      <linearGradient id="trendOngoing" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#60A5FA" stopOpacity={0.8}/>
                      </linearGradient>
                      <linearGradient id="trendCompleted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#34D399" stopOpacity={0.8}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                    <XAxis dataKey="name" stroke="#6B7280" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E5E7EB'
                      }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '13px' }} />
                    <Bar dataKey="pending" fill="url(#trendPending)" name="Pending" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ongoing" fill="url(#trendOngoing)" name="Ongoing" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="completed" fill="url(#trendCompleted)" name="Completed" radius={[4, 4, 0, 0]} />
                    <Line dataKey="total" stroke="#8B5CF6" strokeWidth={2} name="Total Jobs" dot={{ r: 4 }} />
                    <Line dataKey="efficiency" stroke="#EC4899" strokeWidth={2} name="Efficiency %" dot={{ r: 4 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[700px] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="bg-[#1F3A93] text-white px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {selectedDetailType === 'pending' && 'Pending Jobs'}
                {selectedDetailType === 'ongoing' && 'Ongoing Jobs'}
                {selectedDetailType === 'completed' && 'Completed Jobs'}
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="hover:bg-white/10 p-2 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-3">
                {getFilteredJobs().map((job) => (
                  <div
                    key={job.id}
                    className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-[#5BA5A8] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-medium text-gray-900">
                            Job #{job.id}
                          </span>
                          <span
                            className={`px-2 py-1 rounded text-xs ${
                              job.severity === 'Critical'
                                ? 'bg-red-100 text-red-800'
                                : job.severity === 'High'
                                ? 'bg-orange-100 text-orange-800'
                                : job.severity === 'Medium'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {job.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-900 font-medium mb-1">{job.title}</p>
                        <p className="text-xs text-gray-600">
                          {job.category} • {job.location}
                        </p>
                        {job.assignedTechnician && (
                          <p className="text-xs text-gray-600 mt-1">
                            Assigned to: {job.assignedTechnician}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
              <button
                onClick={() => setShowDetailModal(false)}
                className="bg-[#5BA5A8] text-white px-6 py-2 rounded-lg hover:bg-[#4A9B9E] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}