import { FileText, Clock, CheckCircle, CheckCheck } from 'lucide-react';

interface SummaryCardsRowProps {
  stats: {
    total: number;
    pending: number;
    acknowledged: number;
    completed: number;
  };
}

export function SummaryCardsRow({ stats }: SummaryCardsRowProps) {
  const cards = [
    {
      label: 'Total Requests',
      value: stats.total,
      icon: <FileText className="w-6 h-6 text-[#5BA5A8]" />,
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: <Clock className="w-6 h-6 text-[#5BA5A8]" />,
    },
    {
      label: 'Acknowledged',
      value: stats.acknowledged,
      icon: <CheckCircle className="w-6 h-6 text-[#5BA5A8]" />,
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: <CheckCheck className="w-6 h-6 text-[#5BA5A8]" />,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl p-4 shadow-md border-2 border-[#5BA5A8]/20"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="bg-blue-50 p-2 rounded-xl">
              {card.icon}
            </div>
          </div>
          <div className="text-3xl text-gray-900 mb-1">{card.value}</div>
          <div className="text-gray-600">{card.label}</div>
        </div>
      ))}
    </div>
  );
}
