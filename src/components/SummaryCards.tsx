import { FileText, CheckSquare, Clock, CheckCircle } from 'lucide-react';
import type { WorkOrder } from '../App';

interface SummaryCardsProps {
  workOrders: WorkOrder[];
}

export function SummaryCards({ workOrders }: SummaryCardsProps) {
  const newRequests = workOrders.filter(wo => wo.status === 'New').length;
  const acknowledged = workOrders.filter(wo => wo.status === 'Acknowledged').length;
  const inProgress = workOrders.filter(wo => wo.status === 'In Progress').length;
  const completedToday = 12; // Mock data for completed today

  const cards = [
    {
      title: 'New Requests',
      value: newRequests,
      icon: <FileText className="w-8 h-8 text-[#0A8C9D]" />,
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Acknowledged Requests',
      value: acknowledged,
      icon: <CheckSquare className="w-8 h-8 text-[#0A8C9D]" />,
      bgColor: 'bg-teal-50',
    },
    {
      title: 'In Progress',
      value: inProgress,
      icon: <Clock className="w-8 h-8 text-[#0A8C9D]" />,
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Completed Today',
      value: completedToday,
      icon: <CheckCircle className="w-8 h-8 text-[#0A8C9D]" />,
      bgColor: 'bg-green-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-600 mb-2">{card.title}</p>
              <p className="text-black text-4xl">{card.value}</p>
            </div>
            <div className={`${card.bgColor} p-3 rounded-xl`}>
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
