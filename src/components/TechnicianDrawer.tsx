import { useState, useEffect } from 'react';
import { X, User, Star } from 'lucide-react';
import type { WorkOrder } from '../App';

interface TechnicianDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  workOrder: WorkOrder | null;
  onAssign: (technicianName: string) => void;
}

interface Technician {
  id: string;
  name: string;
  category: string;
  rating: number;
  availability: string;
  completedJobs: number;
}

const technicians: Technician[] = [
  { id: '1', name: 'Carlos Martinez', category: 'Electrical', rating: 4.8, availability: 'Available', completedJobs: 156 },
  { id: '2', name: 'Ahmed Hassan', category: 'Electrical', rating: 4.6, availability: 'Available', completedJobs: 142 },
  { id: '3', name: 'Robert Chen', category: 'Plumbing', rating: 4.9, availability: 'Available', completedJobs: 203 },
  { id: '4', name: 'Maria Garcia', category: 'Plumbing', rating: 4.7, availability: 'Busy', completedJobs: 178 },
  { id: '5', name: 'James Wilson', category: 'ICT', rating: 4.8, availability: 'Available', completedJobs: 189 },
  { id: '6', name: 'Priya Sharma', category: 'ICT', rating: 4.9, availability: 'Available', completedJobs: 215 },
  { id: '7', name: 'Michael Brown', category: 'Civil', rating: 4.5, availability: 'Available', completedJobs: 134 },
  { id: '8', name: 'David Lee', category: 'Carpentry', rating: 4.7, availability: 'Available', completedJobs: 167 },
  { id: '9', name: 'Lisa Taylor', category: 'Carpentry', rating: 4.6, availability: 'Busy', completedJobs: 145 },
  { id: '10', name: 'John Anderson', category: 'Cleaning', rating: 4.8, availability: 'Available', completedJobs: 298 },
];

export function TechnicianDrawer({ isOpen, onClose, workOrder, onAssign }: TechnicianDrawerProps) {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('');
  const [selectedTechnician, setSelectedTechnician] = useState<string | null>(null);

  useEffect(() => {
    if (workOrder) {
      setSelectedCategory(workOrder.category);
      setSelectedSeverity(workOrder.priority);
    }
  }, [workOrder]);

  const filteredTechnicians = technicians.filter(
    tech => tech.category === selectedCategory
  );

  const handleAssign = () => {
    const tech = technicians.find(t => t.id === selectedTechnician);
    if (tech) {
      onAssign(tech.name);
      setSelectedTechnician(null);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 h-full w-[500px] bg-white shadow-2xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-black">Assign Technician</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {workOrder && (
            <div className="mb-6 p-4 bg-gray-50 rounded-xl">
              <p className="text-gray-600 mb-1">Work Order</p>
              <p className="text-black">{workOrder.woNumber}</p>
              <p className="text-gray-900 mt-2">{workOrder.issue}</p>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-gray-700 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0A8C9D]"
              >
                <option value="">Select category</option>
                <option>Electrical</option>
                <option>Plumbing</option>
                <option>ICT</option>
                <option>Civil</option>
                <option>Carpentry</option>
                <option>Cleaning</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Severity</label>
              <select
                value={selectedSeverity}
                onChange={e => setSelectedSeverity(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0A8C9D]"
              >
                <option value="">Select severity</option>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 mb-3">Recommended Technicians</label>
              {filteredTechnicians.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Select a category to see available technicians
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredTechnicians.map(tech => (
                    <button
                      key={tech.id}
                      onClick={() => setSelectedTechnician(tech.id)}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                        selectedTechnician === tech.id
                          ? 'border-[#0A8C9D] bg-teal-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#0A8C9D] flex items-center justify-center text-white flex-shrink-0">
                          <User className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-gray-900">{tech.name}</p>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-gray-900">{tech.rating}</span>
                            </div>
                          </div>
                          <p className="text-gray-600 mb-2">{tech.category}</p>
                          <div className="flex items-center gap-4">
                            <span className={`px-2 py-1 rounded-lg text-sm ${
                              tech.availability === 'Available'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-orange-100 text-orange-700'
                            }`}>
                              {tech.availability}
                            </span>
                            <span className="text-gray-600">
                              {tech.completedJobs} jobs completed
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-gray-200 text-gray-900 rounded-xl hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={!selectedTechnician}
            className="flex-1 px-6 py-3 bg-[#0A8C9D] text-white rounded-xl hover:bg-[#097889] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Assign
          </button>
        </div>
      </div>
    </>
  );
}
