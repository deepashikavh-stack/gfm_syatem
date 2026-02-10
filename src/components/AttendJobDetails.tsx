import { useState, useEffect } from 'react';
import { X, ChevronLeft, Camera, Plus, Calendar as CalendarIcon, Clock, AlertCircle, ChevronDown, User, MapPin, Image as ImageIcon, Phone } from 'lucide-react';
import type { JobRequest } from '../types/job';
import { ImageWithFallback } from './figma/ImageWithFallback';
import backgroundImage from 'figma:asset/073d7677ade4de78ad63cd3bbefda4bb21795387.png';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { cn } from './ui/utils';
import { format } from 'date-fns';
import { jobService } from '../services/jobService';
import { authService } from '../services/authService';
import { notificationService } from '../services/notificationService';

interface AttendJobDetailsProps {
  job: JobRequest;
  onClose: () => void;
  onJobAttended: (id: string, timestamp: string) => void;
  onJobCompleted: (id: string, timestamp: string, isDelayed: boolean, possibleCompletionDate: string) => void;
  onCloseJob: (id: string) => void;
  onNavigateToRequester: () => void;
  onNavigateToAssets: () => void;
  onCategoryChange?: (id: string, category: string) => void;
  onSeverityChange?: (id: string, severity: 'Low' | 'Medium' | 'High' | 'Critical') => void;
  currentUserId?: string;
}

export function AttendJobDetails({
  job,
  onClose,
  onJobAttended,
  onJobCompleted,
  onCloseJob,
  onNavigateToRequester,
  onNavigateToAssets,
  onCategoryChange,
  onSeverityChange,
  currentUserId,
}: AttendJobDetailsProps) {
  const [jobStatus, setJobStatus] = useState<'pending' | 'ongoing' | 'completed' | 'closed'>('pending');
  const [attendedTime, setAttendedTime] = useState('');
  const [completedTime, setCompletedTime] = useState('');
  const [completionDates, setCompletionDates] = useState<string[]>(job.expectedCompletionDates || []);
  const [selectedDate, setSelectedDate] = useState('');
  const [workRemarks, setWorkRemarks] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [additionalComments, setAdditionalComments] = useState('');

  // Sync state when job prop changes (Realtime)
  useEffect(() => {
    setAttendedTime(job.attendedTime || '');
    setCompletedTime(job.completedTime || '');
    setCompletionDates(job.expectedCompletionDates || []);
    setWorkRemarks(job.workRemarks || '');
    setAdditionalComments(job.additionalComments || '');
    if (job.status === 'Completed') setJobStatus('completed');
    else if (job.status === 'Closed') setJobStatus('closed');
    else if (job.status === 'In Progress') setJobStatus('ongoing');
    else setJobStatus('pending');
  }, [job]);

  // New state for tabs
  const [selectedTechnician, setSelectedTechnician] = useState<string>('');
  const [showTechnicianDropdown, setShowTechnicianDropdown] = useState(false);

  const technicians = [
    'Amir Khan', 'Sara Ahmed', 'John Smith', 'Fatima Ali', 'David Lee',
    'Ayesha Malik', 'Robert Brown', 'Zainab Hassan', 'Michael Chen', 'Nadia Iqbal',
  ];

  // Check if all required fields are filled
  const allFieldsFilled = selectedTechnician;

  const handleStartJob = () => {
    const timestamp = new Date().toISOString();

    setAttendedTime(timestamp);
    setJobStatus('ongoing');
    onJobAttended(job.id, timestamp);
  };

  const handleCompleteJob = async () => {
    const timestamp = new Date().toISOString();

    try {
      // Save remarks, technician, and update status
      await jobService.updateJob(job.id, {
        workRemarks,
        additionalComments,
        status: 'Completed',
        completedTime: timestamp
      });

      // Upload photos
      if (currentUserId && photoFiles.length > 0) {
        for (const file of photoFiles) {
          await jobService.uploadJobPhoto(job.id, file, currentUserId);
        }
      }

    } catch (error) {
      console.error("Error saving job completion details", error);
    }

    setCompletedTime(timestamp);
    setJobStatus('completed');
    onJobCompleted(job.id, timestamp, completionDates.length > 0, selectedDate);
  };

  const handleCloseJobClick = () => {
    setJobStatus('closed');
    onCloseJob(job.id);
    // Navigate to Requester Portal after closing
    setTimeout(() => {
      onNavigateToRequester();
    }, 2000);
  };

  const handleAddCompletionDate = async () => {
    if (selectedDate && completionDates.length < 3) {
      const newDates = [...completionDates, selectedDate];
      setCompletionDates(newDates);
      setSelectedDate('');

      try {
        // Persist to DB
        await jobService.updateJob(job.id, {
          expectedCompletionDates: newDates
        });

        // Notify Requester
        if (job.requesterId) {
          await notificationService.createNotification({
            user_id: job.requesterId,
            job_id: job.id,
            title: 'Completion Date Updated',
            message: `A new possible completion date has been set for your request "${job.title}": ${format(new Date(selectedDate), "PPP")}.`,
            type: 'status_update'
          });
        }
      } catch (err) {
        console.error("Failed to update completion date", err);
      }
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setPhotoFiles(prev => [...prev, ...newFiles]);
      const newPhotos = newFiles.map(file => URL.createObjectURL(file));
      setUploadedPhotos(prev => [...prev, ...newPhotos]);
    }
  };

  return (
    <div className="w-full h-[900px] relative flex flex-col overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src={backgroundImage}
          alt="School Building"
          className="w-full h-full object-cover"
        />
        {/* Teal Overlay */}
        <div className="absolute inset-0 bg-[#5BA5A8]/40"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="bg-[#187377] text-white px-6 py-4 flex items-center justify-between flex-shrink-0 h-14">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="hover:bg-white/10 p-2 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h2 className="text-[20px]">Attend Job – Work Details</h2>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/10 p-2 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Job Information Section */}
            <div className="bg-white/95 rounded-xl p-5 border border-blue-200 shadow-sm">
              <h3 className="text-base text-[#0A8C9D] mb-4">Job Information</h3>
              <div className="grid grid-cols-2 gap-4">
                {/* Left Column */}
                <div className="space-y-3">
                  {/* Requester Info */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-start gap-2">
                        <User className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <label className="block text-gray-500">Requester Name</label>
                          <p className="text-gray-900">{job.requester}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Phone className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <label className="block text-gray-500">Contact Number</label>
                          <p className="text-gray-900">{job.contactNumber}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Request Title */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <label className="block text-sm text-gray-500 mb-1.5">Request Title</label>
                    <p className="text-base text-gray-900">{job.title}</p>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-3">
                  {/* Description */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <label className="block text-sm text-gray-500 mb-1.5">Description of the Issue</label>
                    <p className="text-sm text-gray-900">{job.description}</p>
                  </div>

                  {/* Uploaded Media */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <label className="block text-sm text-gray-500 mb-2.5">Uploaded Media</label>
                    {job.photos && job.photos.length > 0 ? (
                      <div className="grid grid-cols-3 gap-2">
                        {job.photos.map((photo, index) => (
                          <div key={index} className="aspect-square rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
                            <img
                              src={photo}
                              alt={`Evidence ${index + 1}`}
                              className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => window.open(photo, '_blank')}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="border border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center gap-2 text-sm bg-gray-50">
                        <ImageIcon className="w-6 h-6 text-gray-400" />
                        <span className="text-gray-600">No media uploaded</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs Section - Assign Technician and Possible Date of Completion on same line */}
            <div className="grid grid-cols-2 gap-6">
              {/* Assign Technician */}
              <div className="bg-white/95 rounded-xl p-5 border border-gray-200 shadow-sm">
                <label className="block text-sm text-gray-500 mb-3">Assign Technician</label>
                {!selectedTechnician && jobStatus === 'pending' && (
                  <button
                    onClick={() => setShowTechnicianDropdown(!showTechnicianDropdown)}
                    className="w-full bg-[#0A8C9D] text-white py-2.5 px-4 rounded-lg hover:bg-[#097280] transition-colors flex items-center justify-center gap-2 text-base"
                  >
                    Select Technician
                    <ChevronDown className={`w-5 h-5 transition-transform ${showTechnicianDropdown ? 'rotate-180' : ''}`} />
                  </button>
                )}

                {showTechnicianDropdown && !selectedTechnician && jobStatus === 'pending' && (
                  <div className="mt-2 bg-gray-50 border border-gray-200 rounded-lg overflow-hidden max-h-48 overflow-y-auto">
                    {technicians.map((tech, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setSelectedTechnician(tech);
                          setShowTechnicianDropdown(false);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-[#5BA5A8] hover:text-white transition-colors border-b border-gray-200 last:border-b-0 text-base"
                      >
                        {tech}
                      </button>
                    ))}
                  </div>
                )}

                {selectedTechnician && (
                  <div className="bg-[#5BA5A8] text-white px-4 py-2.5 rounded-lg flex items-center justify-between text-base">
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      <span>{selectedTechnician}</span>
                    </div>
                    {jobStatus === 'pending' && (
                      <button
                        onClick={() => setSelectedTechnician('')}
                        className="hover:bg-white/20 rounded p-1 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Possible Date of Completion */}
              <div className="bg-white/95 rounded-xl p-5 border border-gray-200 shadow-sm">
                <label className="block text-sm text-gray-500 mb-3">Possible Date of Completion</label>
                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        disabled={!allFieldsFilled || (jobStatus !== 'pending' && jobStatus !== 'ongoing') || completionDates.length >= 3}
                        className={cn(
                          "flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-base flex items-center justify-between transition-colors",
                          (!allFieldsFilled || (jobStatus !== 'pending' && jobStatus !== 'ongoing') || completionDates.length >= 3) && "bg-gray-100 cursor-not-allowed opacity-50",
                          selectedDate ? "text-gray-900" : "text-gray-400"
                        )}
                      >
                        {selectedDate ? (
                          format(new Date(selectedDate), "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="h-4 w-4 opacity-50" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate ? new Date(selectedDate) : undefined}
                        onSelect={(date) => {
                          if (date) {
                            setSelectedDate(date.toISOString());
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <button
                    onClick={handleAddCompletionDate}
                    disabled={!selectedDate || !allFieldsFilled || (jobStatus !== 'pending' && jobStatus !== 'ongoing') || completionDates.length >= 3}
                    className={`px-5 py-2.5 rounded-lg text-base transition-colors ${selectedDate && allFieldsFilled && (jobStatus === 'pending' || jobStatus === 'ongoing') && completionDates.length < 3
                      ? 'bg-[#0A8C9D] text-white hover:bg-[#097280]'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {/* Previous Completion Dates */}
                {completionDates.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    <p className="text-sm text-gray-500">
                      {completionDates.length >= 3 ? 'Max completion dates reached:' : 'Completion Dates History:'}
                    </p>
                    {completionDates.map((date, index) => (
                      <div key={index} className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded">
                        {new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Start Job / Ongoing Button */}
            <button
              onClick={handleStartJob}
              disabled={!allFieldsFilled || jobStatus !== 'pending'}
              className={`w-full py-3.5 rounded-lg transition-colors text-base shadow-md font-medium ${jobStatus === 'ongoing'
                ? 'bg-blue-600 text-white cursor-default'
                : allFieldsFilled && jobStatus === 'pending'
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            >
              {jobStatus === 'ongoing' ? 'Ongoing' : 'Start Job'}
            </button>

            {/* Job Started Time */}
            {attendedTime && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 shadow-sm">
                <div className="flex items-center gap-3 text-base">
                  <Clock className="w-6 h-6 text-blue-600" />
                  <div>
                    <p className="text-blue-900 font-medium">Job Started</p>
                    <p className="text-blue-700">
                      {attendedTime.includes('T') || attendedTime.includes('-')
                        ? format(new Date(attendedTime), "MMM d, yyyy, hh:mm a")
                        : attendedTime}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Upload Work Evidence Section - Only visible after job started */}
            {jobStatus !== 'pending' && (
              <>
                <div className="bg-white/95 rounded-xl p-5 border-2 border-gray-300 shadow-sm">
                  <h3 className="text-base text-[#0A8C9D] mb-4">Upload Work Evidence</h3>

                  <div className="space-y-5">
                    {/* Photo Upload */}
                    <div>
                      <label className="block text-sm text-gray-500 mb-3">Photos of Completed Job</label>
                      <div className="flex items-center gap-2">
                        <label className={`flex-1 border-2 border-dashed rounded-lg p-4 flex items-center justify-center gap-2 cursor-pointer transition-colors text-sm ${jobStatus === 'completed' || jobStatus === 'closed' ? 'border-gray-200 bg-gray-50 cursor-not-allowed' : 'border-gray-300 hover:border-[#5BA5A8]'
                          }`}>
                          <Camera className="w-6 h-6 text-gray-400" />
                          <span className="text-gray-600">Upload Photos</span>
                          <input
                            type="file"
                            accept="image/*,video/*"
                            multiple
                            onChange={handlePhotoUpload}
                            disabled={jobStatus === 'completed' || jobStatus === 'closed'}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {uploadedPhotos.length > 0 && (
                        <div className="grid grid-cols-4 gap-2 mt-3">
                          {uploadedPhotos.map((photo, index) => (
                            <div key={index} className="relative aspect-square">
                              <img
                                src={photo}
                                alt={`Upload ${index + 1}`}
                                className="w-full h-full object-cover rounded-lg border border-gray-200"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Remarks */}
                    <div>
                      <label className="block text-sm text-gray-500 mb-3">Remarks / Notes</label>
                      <textarea
                        value={workRemarks}
                        onChange={(e) => setWorkRemarks(e.target.value)}
                        disabled={jobStatus === 'completed' || jobStatus === 'closed'}
                        placeholder="Add work notes, materials used, issues encountered..."
                        className={`w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] resize-none ${jobStatus === 'completed' || jobStatus === 'closed' ? 'bg-gray-100 cursor-not-allowed' : ''
                          }`}
                        rows={4}
                      />
                    </div>
                  </div>
                </div>

                {/* Mark as Completed Button */}
                {jobStatus === 'ongoing' && (
                  <button
                    onClick={handleCompleteJob}
                    className="w-full bg-[#5BA5A8] text-white py-3.5 rounded-lg hover:bg-[#4A9B9E] transition-colors text-base shadow-md font-medium"
                  >
                    Mark Job as Completed
                  </button>
                )}

                {/* Job Completed Time */}
                {completedTime && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-5 shadow-sm">
                    <div className="flex items-center gap-3 text-base">
                      <Clock className="w-6 h-6 text-green-600" />
                      <div>
                        <p className="text-green-900 font-medium">Job Completed</p>
                        <p className="text-green-700">
                          {completedTime.includes('T') || completedTime.includes('-')
                            ? format(new Date(completedTime), "MMM d, yyyy, hh:mm a")
                            : completedTime}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Additional Comments - Between Mark as Completed and Close Job */}
                {jobStatus === 'completed' && (
                  <div className="bg-white/95 rounded-xl p-5 border border-gray-200 shadow-sm">
                    <label className="block text-sm text-gray-500 mb-3">Additional Comments</label>
                    <textarea
                      value={additionalComments}
                      onChange={(e) => setAdditionalComments(e.target.value)}
                      placeholder="Add any final comments before closing the job..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] resize-none"
                      rows={3}
                    />
                  </div>
                )}

                {/* Close Job Button - Only visible after completion */}
                {jobStatus === 'completed' && (
                  <button
                    onClick={handleCloseJobClick}
                    className="w-full bg-gray-800 text-white py-3.5 rounded-lg hover:bg-gray-900 transition-colors text-base shadow-md font-medium"
                  >
                    Close Job
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}