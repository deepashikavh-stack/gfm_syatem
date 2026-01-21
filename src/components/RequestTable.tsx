import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { WorkOrder } from '../App';

interface RequestTableProps {
  workOrders: WorkOrder[];
  onAssignTechnician: (wo: WorkOrder) => void;
  onAcknowledge: (wo: WorkOrder) => void;
  onUpdateWorkOrder: (id: string, field: string, value: string) => void;
}

export function RequestTable({
  workOrders,
  onAssignTechnician,
  onAcknowledge,
  onUpdateWorkOrder,
}: RequestTableProps) {
  const [filters, setFilters] = useState({
    category: 'All',
    priority: 'All',
    location: 'All',
    status: 'All',
  });

  const filteredWorkOrders = workOrders.filter(wo => {
    if (filters.category !== 'All' && wo.category !== filters.category) return false;
    if (filters.priority !== 'All' && wo.priority !== filters.priority) return false;
    if (filters.location !== 'All' && wo.location !== filters.location) return false;
    if (filters.status !== 'All' && wo.status !== filters.status) return false;
    return true;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-700';
      case 'High': return 'bg-orange-100 text-orange-700';
      case 'Medium': return 'bg-yellow-100 text-yellow-700';
      case 'Low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'New': return 'bg-blue-100 text-blue-700';
      case 'Acknowledged': return 'bg-teal-100 text-teal-700';
      case 'In Progress': return 'bg-orange-100 text-orange-700';
      case 'Assigned': return 'bg-purple-100 text-purple-700';
      case 'Completed': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-black mb-4">Request Management</h2>
        
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Category"
            value={filters.category}
            onChange={value => setFilters(prev => ({ ...prev, category: value }))}
            options={['All', 'Electrical', 'Plumbing', 'ICT', 'Civil', 'Carpentry', 'Cleaning']}
          />
          <FilterDropdown
            label="Priority"
            value={filters.priority}
            onChange={value => setFilters(prev => ({ ...prev, priority: value }))}
            options={['All', 'Low', 'Medium', 'High', 'Critical']}
          />
          <FilterDropdown
            label="Location"
            value={filters.location}
            onChange={value => setFilters(prev => ({ ...prev, location: value }))}
            options={['All', 'Block A', 'Block B', 'Block C', 'Auditorium', 'Washrooms', 'Classroom']}
          />
          <FilterDropdown
            label="Status"
            value={filters.status}
            onChange={value => setFilters(prev => ({ ...prev, status: value }))}
            options={['All', 'New', 'Acknowledged', 'In Progress', 'Assigned', 'Completed']}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-gray-600">WO Number</th>
              <th className="px-6 py-4 text-left text-gray-600">Requester</th>
              <th className="px-6 py-4 text-left text-gray-600">Issue Description</th>
              <th className="px-6 py-4 text-left text-gray-600">Location</th>
              <th className="px-6 py-4 text-left text-gray-600">Priority</th>
              <th className="px-6 py-4 text-left text-gray-600">Category</th>
              <th className="px-6 py-4 text-left text-gray-600">Submitted Time</th>
              <th className="px-6 py-4 text-left text-gray-600">Status</th>
              <th className="px-6 py-4 text-left text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredWorkOrders.map(wo => (
              <tr key={wo.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-900">{wo.woNumber}</td>
                <td className="px-6 py-4 text-gray-900">{wo.requester}</td>
                <td className="px-6 py-4 text-gray-900">{wo.issue}</td>
                <td className="px-6 py-4">
                  <select
                    value={wo.location}
                    onChange={e => onUpdateWorkOrder(wo.id, 'location', e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0A8C9D]"
                  >
                    <option>Block A</option>
                    <option>Block B</option>
                    <option>Block C</option>
                    <option>Auditorium</option>
                    <option>Washrooms</option>
                    <option>Classroom</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <select
                    value={wo.priority}
                    onChange={e => onUpdateWorkOrder(wo.id, 'priority', e.target.value)}
                    className={`px-3 py-1.5 rounded-lg ${getPriorityColor(wo.priority)} border-0 focus:outline-none focus:ring-2 focus:ring-[#0A8C9D]`}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg">
                    {wo.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600">{wo.submittedTime}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1.5 rounded-lg ${getStatusColor(wo.status)}`}>
                    {wo.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {wo.status === 'New' && (
                      <button
                        onClick={() => onAcknowledge(wo)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Acknowledge
                      </button>
                    )}
                    {(wo.status === 'Acknowledged' || wo.status === 'New') && (
                      <button
                        onClick={() => onAssignTechnician(wo)}
                        className="px-4 py-2 bg-[#0A8C9D] text-white rounded-lg hover:bg-[#097889] transition-colors"
                      >
                        Assign Technician
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface FilterDropdownProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}

function FilterDropdown({ label, value, onChange, options }: FilterDropdownProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="appearance-none px-4 py-2 pr-10 bg-white border border-gray-300 rounded-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A8C9D] focus:border-transparent"
      >
        {options.map(option => (
          <option key={option} value={option}>
            {label}: {option}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
    </div>
  );
}
