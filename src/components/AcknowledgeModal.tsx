import { CheckCircle } from 'lucide-react';
import type { WorkOrder } from '../App';

interface AcknowledgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  workOrder: WorkOrder | null;
}

export function AcknowledgeModal({ isOpen, onClose, onConfirm, workOrder }: AcknowledgeModalProps) {
  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4"
          onClick={e => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-[#0A8C9D]" />
              </div>
              <h3 className="text-black mb-2">Send Acknowledgement Message?</h3>
              {workOrder && (
                <div className="mt-4 p-4 bg-gray-50 rounded-xl w-full">
                  <p className="text-gray-600 mb-1">Work Order</p>
                  <p className="text-gray-900">{workOrder.woNumber}</p>
                  <p className="text-gray-700 mt-2">{workOrder.issue}</p>
                  <p className="text-gray-600 mt-1">Requester: {workOrder.requester}</p>
                </div>
              )}
              <p className="text-gray-600 mt-4">
                This will notify the requester that their request has been received and is being reviewed.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-900 rounded-xl hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 px-6 py-3 bg-[#0A8C9D] text-white rounded-xl hover:bg-[#097889] transition-colors"
              >
                Yes, Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
