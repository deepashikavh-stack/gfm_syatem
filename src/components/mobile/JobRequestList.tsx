import { MapPin, ChevronDown } from 'lucide-react';
import type { JobRequest } from '../../App';

interface JobRequestListProps {
  requests: JobRequest[];
  onAcknowledge: (id: string) => void;
  onAssignTechnician: (id: string, technician: string) => void;
  onSeverityChange: (id: string, severity: 'Low' | 'Medium' | 'High' | 'Critical') => void;
  onCategoryChange: (id: string, category: string) => void;
  onDescriptionChange: (id: string, description: string) => void;
  onJobClick: (job: JobRequest) => void;
}

export function JobRequestList({ 
  requests, 
  onAcknowledge, 
  onAssignTechnician, 
  onSeverityChange,
  onCategoryChange,
  onDescriptionChange,
  onJobClick 
}: JobRequestListProps) {
  const technicians = [
    'Select Technician',
    'Carlos Martinez',
    'Ahmed Hassan',
    'Robert Chen',
    'Maria Garcia',
    'James Wilson',
    'Priya Sharma',
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Low': return 'bg-green-500 text-white';
      case 'Medium': return 'bg-yellow-500 text-white';
      case 'High': return 'bg-orange-500 text-white';
      case 'Critical': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-gray-700">Job Requests</h3>
      {requests.map(request => (
        <div
          key={request.id}
          onClick={() => onJobClick(request)}
          className="bg-white rounded-3xl p-5 shadow-lg cursor-pointer hover:shadow-xl transition-shadow"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="text-gray-900 mb-1">{request.title}</h3>
              <div className="flex items-center gap-1 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{request.location}</span>
              </div>
            </div>
            <div className="relative">
              <select
                value={request.severity}
                onChange={e => onSeverityChange(request.id, e.target.value as 'Low' | 'Medium' | 'High' | 'Critical')}
                className={`appearance-none px-3 py-1 pr-8 rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] ${getSeverityColor(request.severity)}`}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white pointer-events-none" />
            </div>
          </div>

          <p className="text-gray-600 mb-4 line-clamp-2">
            {request.description}
          </p>

          <div className="space-y-3">
            <div className="relative">
              <select
                value={request.assignedTechnician || 'Select Technician'}
                onChange={e => {
                  if (e.target.value !== 'Select Technician') {
                    onAssignTechnician(request.id, e.target.value);
                  }
                }}
                className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 pr-10 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent"
              >
                {technicians.map(tech => (
                  <option key={tech} value={tech}>
                    {tech === 'Select Technician' ? 'Assign Technician' : tech}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
            </div>

            {!request.isAcknowledged && (
              <button
                onClick={() => onAcknowledge(request.id)}
                className="w-full bg-[#5BA5A8] text-white py-3 rounded-xl hover:bg-[#4A9B9E] transition-colors"
              >
                Acknowledge
              </button>
            )}

            {request.isAcknowledged && (
              <div className="w-full bg-green-50 text-green-700 py-3 rounded-xl text-center border border-green-200">
                ✓ Acknowledged
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}