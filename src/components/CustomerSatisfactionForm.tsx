import { useState } from 'react';
import { CheckCircle, Star, Calendar, User, Wrench, Tag, FileText } from 'lucide-react';
import { StarRating } from './StarRating';
import type { JobRequest } from '../types/job';
import { feedbackService } from '../services/feedbackService';

interface CustomerSatisfactionFormProps {
  job: JobRequest;
  onClose: () => void;
}

export function CustomerSatisfactionForm({ job, onClose }: CustomerSatisfactionFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [overallSatisfaction, setOverallSatisfaction] = useState(0);
  const [qualityOfWork, setQualityOfWork] = useState(0);
  const [timeliness, setTimeliness] = useState(0);
  const [comments, setComments] = useState('');
  const [wouldRecommend, setWouldRecommend] = useState<'yes' | 'no' | ''>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required field
    if (overallSatisfaction === 0) {
      return;
    }

    try {
      await feedbackService.submitFeedback({
        jobId: job.id,
        overallSatisfaction,
        qualityOfWork,
        timeliness,
        comments,
        wouldRecommend
      });

      setIsSubmitted(true);
      setIsLocked(true);
    } catch (error) {
      console.error("Failed to submit feedback", error);
      // Handle error (maybe show toast, but for now we just log)
    }
  };

  const handleSkip = () => {
    onClose();
  };

  if (isSubmitted) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-teal-50 flex items-center justify-center overflow-hidden z-50">
        <div className="bg-white rounded-2xl shadow-2xl p-12 max-w-lg w-full mx-4 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-3xl text-gray-900 mb-3">Thank You for Your Feedback</h2>
          <p className="text-gray-600 text-lg mb-6">
            Your feedback has been submitted successfully.
          </p>
          <button
            onClick={onClose}
            className="bg-gradient-to-r from-[#0A8C9D] to-[#5BA5A8] text-white px-8 py-3 rounded-lg hover:opacity-90 transition-opacity"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-teal-50 flex items-center justify-center overflow-hidden z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 flex flex-col overflow-hidden" style={{ height: '85vh', maxHeight: '800px' }}>
        {/* Header - Fixed at top */}
        <div className="bg-gradient-to-r from-[#0A8C9D] to-[#5BA5A8] text-white px-8 py-5 text-center flex-shrink-0">
          <h1 className="text-3xl mb-2">We Value Your Feedback</h1>
          <p className="text-blue-100">Your job has been completed. Please rate our service.</p>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-8">
          {/* Job Summary Card */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-6 mb-6 border border-gray-200">
            <h3 className="text-[#1F3A93] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <span>Job Summary</span>
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Job ID</p>
                  <p className="text-gray-900">#{job.id}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Wrench className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Job Title</p>
                  <p className="text-gray-900">{job.title}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Category</p>
                  <p className="text-gray-900">{job.category}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Assigned Technician</p>
                  <p className="text-gray-900">{job.assignedTechnician || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Completion Date</p>
                  <p className="text-gray-900">
                    {job.completedTime || new Date().toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Form */}
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              {/* Overall Satisfaction */}
              <div>
                <label className="block text-gray-900 mb-2">
                  Overall Satisfaction <span className="text-red-500">*</span>
                </label>
                <StarRating
                  value={overallSatisfaction}
                  onChange={setOverallSatisfaction}
                  required={true}
                />
              </div>

              {/* Quality of Work */}
              <div>
                <label className="block text-gray-900 mb-2">
                  Quality of Work
                </label>
                <StarRating
                  value={qualityOfWork}
                  onChange={setQualityOfWork}
                />
              </div>

              {/* Timeliness */}
              <div>
                <label className="block text-gray-900 mb-2">
                  Timeliness
                </label>
                <StarRating
                  value={timeliness}
                  onChange={setTimeliness}
                />
              </div>

              {/* Comments */}
              <div>
                <label className="block text-gray-900 mb-2">
                  Comments
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Share your experience..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:border-transparent resize-none"
                />
              </div>

              {/* Would Recommend */}
              <div>
                <label className="block text-gray-900 mb-3">
                  Would you recommend our service?
                </label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="recommend"
                      value="yes"
                      checked={wouldRecommend === 'yes'}
                      onChange={(e) => setWouldRecommend('yes')}
                      className="w-5 h-5 text-[#5BA5A8] focus:ring-[#5BA5A8] cursor-pointer"
                    />
                    <span className="text-gray-700">Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="recommend"
                      value="no"
                      checked={wouldRecommend === 'no'}
                      onChange={(e) => setWouldRecommend('no')}
                      className="w-5 h-5 text-[#5BA5A8] focus:ring-[#5BA5A8] cursor-pointer"
                    />
                    <span className="text-gray-700">No</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-8">
              <button
                type="submit"
                disabled={overallSatisfaction === 0 || isLocked}
                className={`flex-1 py-3 rounded-lg transition-colors ${overallSatisfaction === 0 || isLocked
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-[#5BA5A8] text-white hover:bg-[#0A8C9D]'
                  }`}
              >
                Submit Feedback
              </button>
              <button
                type="button"
                onClick={handleSkip}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Skip for Now
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}