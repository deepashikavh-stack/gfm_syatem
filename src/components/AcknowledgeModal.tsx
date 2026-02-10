import { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import type { JobRequest } from '../types/job';

interface AcknowledgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (message: string) => void;
  job: JobRequest | null;
}

export function AcknowledgeModal({ isOpen, onClose, onConfirm, job }: AcknowledgeModalProps) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (job) {
      setMessage(`Your request for "${job.title}" has been acknowledged and is now being reviewed.`);
    }
  }, [job]);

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
              <h3 className="text-black text-lg font-semibold mb-2">Send Acknowledgement?</h3>

              {job && (
                <div className="mt-2 mb-4 p-3 bg-gray-50 rounded-xl w-full text-left">
                  <p className="text-xs text-gray-500 uppercase font-semibold">Job ID: #{job.id.slice(0, 8)}</p>
                  <p className="text-gray-900 font-medium truncate">{job.title}</p>
                  <p className="text-sm text-gray-600 truncate">{job.description}</p>
                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">Message to Requester:</p>
                    <textarea
                      className="w-full text-sm p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0A8C9D] focus:border-transparent outline-none resize-none bg-white"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <p className="text-sm text-gray-500">
                This will update the job status and notify the requester.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => onConfirm(message)}
                className="flex-1 px-6 py-3 bg-[#0A8C9D] text-white rounded-xl hover:bg-[#097889] transition-colors font-semibold shadow-lg shadow-[#0A8C9D]/20"
              >
                Send & Acknowledge
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
