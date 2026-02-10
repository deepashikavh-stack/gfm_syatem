
import React from 'react';
import {
    BarChart3,
    Clock,
    CheckCircle2,
    AlertCircle,
    TrendingUp,
    Briefcase,
    Star
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import type { JobRequest } from '../../App';

interface RequesterReportsViewProps {
    jobRequests: JobRequest[];
}

export const RequesterReportsView: React.FC<RequesterReportsViewProps> = ({ jobRequests }) => {
    // --- Data Calculations ---

    // 1. KPI Stats
    const totalRequests = jobRequests.length;
    const completedRequests = jobRequests.filter(j => j.status === 'Closed' || j.completedTime).length;
    const pendingRequests = jobRequests.filter(j => !j.isAcknowledged && j.status !== 'Closed').length;
    const inProgressRequests = jobRequests.filter(j => j.isAcknowledged && !j.completedTime && j.status !== 'Closed').length;

    // 2. Average Rating Calculation
    const ratedJobs = jobRequests.filter(j => j.feedback && j.feedback.overallSatisfaction);
    const averageRating = ratedJobs.length > 0
        ? (ratedJobs.reduce((acc, curr) => acc + (curr.feedback?.overallSatisfaction || 0), 0) / ratedJobs.length).toFixed(1)
        : 'N/A';

    // 3. Status Distribution for Donut Chart
    const statusData = [
        { name: 'Pending', value: pendingRequests, color: '#F59E0B' },
        { name: 'In Progress', value: inProgressRequests, color: '#3B82F6' },
        { name: 'Completed', value: completedRequests, color: '#10B981' },
    ].filter(item => item.value > 0);

    // 4. Monthly Activity (Mock data + real mapping if dates allowed, doing simple mapping for now)
    // Grouping by month simple implementation
    const last6Months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return d.toLocaleString('default', { month: 'short' });
    }).reverse();

    const activityData = last6Months.map(month => {
        // In a real app, strict date parsing would happen here
        // For demo/consistency with mock nature or recent creates:
        // We'll just mock distribution for "visuals" if real timestamps aren't diverse, 
        // or map correctly if they are. Assuming most are "recent".
        // Let's use a deterministic pseudo-random or simple match if job.timestamp exists.
        const count = jobRequests.filter(j => {
            const d = new Date(j.timestamp);
            return d.toLocaleString('default', { month: 'short' }) === month;
        }).length;

        return { name: month, requests: count };
    });


    // 5. Category Distribution
    const categoryCounts: { [key: string]: number } = {};
    jobRequests.forEach(job => {
        const cat = job.category || 'Uncategorized';
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
    const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));

    // 6. Rating Distribution
    const ratingCounts = [0, 0, 0, 0, 0]; // Index 0 is 1 star, Index 4 is 5 stars
    ratedJobs.forEach(job => {
        const rating = job.feedback?.overallSatisfaction;
        if (rating && rating >= 1 && rating <= 5) {
            ratingCounts[rating - 1]++;
        }
    });
    const ratingData = ratingCounts.map((count, index) => ({
        name: `${index + 1} Star${index !== 0 ? 's' : ''}`,
        count,
        fill: index === 4 || index === 3 ? '#10B981' : index === 2 ? '#F59E0B' : '#EF4444' // Green for 4-5, Orange 3, Red 1-2
    }));


    return (
        <div className="p-6 space-y-6 bg-gray-50 min-h-full">

            {/* KPI Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Requests</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">{totalRequests}</h3>
                    </div>
                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                        <Briefcase size={20} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Completed</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">{completedRequests}</h3>
                    </div>
                    <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-600">
                        <CheckCircle2 size={20} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Pending</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">{pendingRequests}</h3>
                    </div>
                    <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center text-amber-600">
                        <Clock size={20} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Avg. Satisfaction</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1 flex items-center gap-1">
                            {averageRating}
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                        </h3>
                    </div>
                    <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center text-purple-600">
                        <TrendingUp size={20} />
                    </div>
                </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Request Status Distribution (Donut) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <BarChart3 size={18} className="text-gray-500" />
                        Request Status Distribution
                    </h3>
                    <div className="h-64 w-full">
                        {statusData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400">
                                No data available
                            </div>
                        )}
                    </div>
                </div>

                {/* Monthly Activity (Bar) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <TrendingUp size={18} className="text-gray-500" />
                        Request Activity (Last 6 Months)
                    </h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={activityData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                                <Tooltip
                                    cursor={{ fill: '#F3F4F6' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="requests" fill="#5BA5A8" radius={[4, 4, 0, 0]} barSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Charts Row 2: Category and Ratings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Category Distribution (Horizontal Bar) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Briefcase size={18} className="text-gray-500" />
                        Top Categories
                    </h3>
                    <div className="h-64 w-full">
                        {categoryData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={categoryData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                                    <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                                    <Tooltip
                                        cursor={{ fill: '#F3F4F6' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="value" fill="#8B5CF6" radius={[0, 4, 4, 0]} barSize={24} name="Requests" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400">
                                No category data
                            </div>
                        )}
                    </div>
                </div>

                {/* Rating Distribution (Bar) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Star size={18} className="text-gray-500" />
                        Satisfaction Ratings
                    </h3>
                    <div className="h-64 w-full">
                        {ratedJobs.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={ratingData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                                    <Tooltip
                                        cursor={{ fill: '#F3F4F6' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={32} name="Reviews">
                                        {ratingData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400">
                                No ratings yet
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Activity Mini-Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800">Recent Request History</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                            <tr>
                                <th className="px-6 py-3 font-medium">ID</th>
                                <th className="px-6 py-3 font-medium">Issue</th>
                                <th className="px-6 py-3 font-medium">Category</th>
                                <th className="px-6 py-3 font-medium">Date</th>
                                <th className="px-6 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {jobRequests.slice(0, 5).map((job) => (
                                <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 text-xs font-mono text-gray-500">#{job.id.slice(0, 6)}</td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{job.title}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{job.category}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {new Date(job.timestamp).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${job.status === 'Closed' ? 'bg-gray-100 text-gray-800' :
                                            job.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                                job.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-amber-100 text-amber-800'
                                            }`}>
                                            {job.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {jobRequests.length === 0 && (
                        <div className="p-8 text-center text-gray-500">No recent activity found.</div>
                    )}
                </div>
            </div>

        </div>
    );
};
