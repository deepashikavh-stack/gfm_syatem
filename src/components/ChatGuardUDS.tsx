import { useState } from 'react';
import { X, ChevronLeft, ChevronDown, User, Building2, Calendar, Phone, FileText, Image, Mic, Paperclip } from 'lucide-react';
import type { JobRequest } from '../App';
import { ImageWithFallback } from './figma/ImageWithFallback';
import backgroundImage from 'figma:asset/073d7677ade4de78ad63cd3bbefda4bb21795387.png';

interface ChatGuardUDSProps {
  job: JobRequest;
  onClose: () => void;
  onAcknowledge: (id: string) => void;
  onAttendJob: (job: JobRequest) => void;
  onPrintJobCard: (id: string) => void;
  onClassificationUpdate: (id: string, data: {
    category?: string;
    severity?: 'Low' | 'Medium' | 'High' | 'Critical';
    location?: string;
  }) => void;
}

export function ChatGuardUDS({
  job,
  onClose,
  onAcknowledge,
  onAttendJob,
  onPrintJobCard,
  onClassificationUpdate,
}: ChatGuardUDSProps) {
  const [category, setCategory] = useState<string>('');
  const [severity, setSeverity] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showSeverityDropdown, setShowSeverityDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

  const categories = ['Electrical', 'Plumbing', 'Mechanical', 'AC Maintenance'];
  const severities = ['Low', 'Medium', 'High', 'Critical'];
  const locations = [
    'Canteen',
    'Office',
    'Grade 5-A',
    "Principal's Office",
    'Library',
    'Science Lab',
    'Staff Room',
    'Auditorium',
    'Playground',
    'Reception',
    'Computer Lab',
    'Art Room',
    'Music Room',
    'Sports Room',
    'Chemistry Lab',
    'Biology Lab',
    'Kindergarten Area',
    'Transport Area',
    'Parking Lot',
    'Maintenance Room',
  ];

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'Low':
        return 'bg-green-500 text-white';
      case 'Medium':
        return 'bg-yellow-500 text-white';
      case 'High':
        return 'bg-orange-500 text-white';
      case 'Critical':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-200 text-gray-700';
    }
  };

  const handleCategorySelect = (cat: string) => {
    setCategory(cat);
    setShowCategoryDropdown(false);
    onClassificationUpdate(job.id, { category: cat, severity: severity as any, location });
  };

  const handleSeveritySelect = (sev: string) => {
    setSeverity(sev);
    setShowSeverityDropdown(false);
    onClassificationUpdate(job.id, { category, severity: sev as any, location });
  };

  const handleLocationSelect = (loc: string) => {
    setLocation(loc);
    setShowLocationDropdown(false);
    onClassificationUpdate(job.id, { category, severity: severity as any, location: loc });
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
        {/* Header - Clean */}
        <div className="bg-[#187377] text-white px-6 py-4 flex items-center justify-between flex-shrink-0 h-14">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="hover:bg-white/10 p-2 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h2 className="text-[20px]">Job Card Details</h2>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/10 p-2 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-6 max-w-6xl mx-auto">
            
            {/* 1. REQUEST DETAILS - Read-only Section */}
            <div className="bg-white/95 rounded-xl p-6 mb-6 shadow-lg">
              <h2 className="text-lg text-gray-900 font-semibold mb-5 uppercase tracking-wide border-b border-gray-200 pb-3">
                Request Details
              </h2>

              <div className="grid grid-cols-2 gap-6 mb-6">
                {/* Requester Name */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">Requester Name</p>
                    <p className="text-sm text-gray-900 font-medium">{job.requester}</p>
                  </div>
                </div>

                {/* Department */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">Department</p>
                    <p className="text-sm text-gray-900 font-medium">Admin Block</p>
                  </div>
                </div>

                {/* Date Submitted */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">Date Submitted / Date Generated</p>
                    <p className="text-sm text-gray-900 font-medium">
                      {job.timestamp ? new Date(job.timestamp).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      }) : 'N/A'}
                    </p>
                  </div>
                </div>

                {/* Requester Contact Information */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">Requester Contact Information</p>
                    <p className="text-sm text-gray-900 font-medium">{job.contactNumber}</p>
                  </div>
                </div>
              </div>

              {/* Request Title - Full Width */}
              <div className="mb-6 flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-teal-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 mb-1">Request Title</p>
                  <p className="text-base text-gray-900 font-semibold">{job.title}</p>
                </div>
              </div>

              {/* Description - Full Width */}
              <div className="mb-6">
                <label className="block text-sm text-gray-900 mb-2 font-semibold">Description of the Issue</label>
                <div className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-700 min-h-[100px]">
                  {job.description}
                </div>
              </div>

              {/* Uploaded Media - Full Width */}
              <div>
                <label className="block text-sm text-gray-900 mb-3 font-semibold">Uploaded Media</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center gap-3 bg-gray-50">
                  <div className="flex items-center gap-4">
                    <Image className="w-8 h-8 text-gray-400" />
                    <Mic className="w-8 h-8 text-gray-400" />
                    <Paperclip className="w-8 h-8 text-gray-400" />
                  </div>
                  <span className="text-sm text-gray-600">No media uploaded</span>
                </div>
              </div>
            </div>

            {/* 2. JOB CLASSIFICATION - Editable Section */}
            <div className="bg-white/95 rounded-xl p-6 mb-6 shadow-lg">
              <h2 className="text-lg text-gray-900 font-semibold mb-5 uppercase tracking-wide border-b border-gray-200 pb-3">
                Job Classification
              </h2>

              <div className="grid grid-cols-3 gap-6">
                {/* Category Dropdown */}
                <div className="relative">
                  <label className="block text-sm text-gray-700 mb-2 font-medium">Category</label>
                  <button
                    onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                    className="w-full text-left text-sm px-4 py-3 border border-gray-300 rounded-lg hover:border-[#5BA5A8] transition-colors flex items-center justify-between bg-white"
                  >
                    <span className={category ? 'text-gray-900 font-medium' : 'text-gray-500'}>
                      {category || 'Select Category'}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>
                  {showCategoryDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => handleCategorySelect(cat)}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 text-sm text-gray-900"
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Severity Dropdown */}
                <div className="relative">
                  <label className="block text-sm text-gray-700 mb-2 font-medium">Severity</label>
                  <button
                    onClick={() => setShowSeverityDropdown(!showSeverityDropdown)}
                    className={`w-full text-left text-sm font-medium px-4 py-3 border rounded-lg transition-colors flex items-center justify-between ${
                      severity
                        ? `${getSeverityColor(severity)} border-transparent`
                        : 'bg-white text-gray-500 border-gray-300 hover:border-[#5BA5A8]'
                    }`}
                  >
                    <span>{severity || 'Select Severity'}</span>
                    <ChevronDown className={`w-4 h-4 ${severity ? 'text-white' : 'text-gray-400'}`} />
                  </button>
                  {showSeverityDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 overflow-hidden">
                      {severities.map((sev) => (
                        <button
                          key={sev}
                          onClick={() => handleSeveritySelect(sev)}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 text-sm text-gray-900"
                        >
                          {sev}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Location Dropdown */}
                <div className="relative">
                  <label className="block text-sm text-gray-700 mb-2 font-medium">Location</label>
                  <button
                    onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                    className="w-full text-left text-sm px-4 py-3 border border-gray-300 rounded-lg hover:border-[#5BA5A8] transition-colors flex items-center justify-between bg-white"
                  >
                    <span className={location ? 'text-gray-900 font-medium' : 'text-gray-500'}>
                      {location || 'Select Location'}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>
                  {showLocationDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
                      {locations.map((loc) => (
                        <button
                          key={loc}
                          onClick={() => handleLocationSelect(loc)}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 text-sm text-gray-900"
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3. ACTIONS - Bottom Section */}
            <div className="flex gap-4 items-center justify-center pb-6">
              {/* Print Job Card - Tertiary/Outline */}
              <button
                onClick={() => onPrintJobCard(job.id)}
                className="px-8 py-3 rounded-lg text-base font-medium border-2 border-gray-400 text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm"
              >
                Print Job Card
              </button>

              {/* Acknowledge Request - Secondary */}
              {!job.isAcknowledged ? (
                <button
                  onClick={() => onAcknowledge(job.id)}
                  className="px-8 py-3 rounded-lg text-base font-medium bg-white text-gray-700 border-2 border-[#5BA5A8] hover:bg-gray-50 transition-colors shadow-sm"
                >
                  Acknowledge Request
                </button>
              ) : (
                <div className="px-8 py-3 rounded-lg text-base font-medium bg-green-50 text-green-700 border-2 border-green-200 flex items-center gap-2">
                  ✓ Request Acknowledged
                </div>
              )}

              {/* Attend Job - Primary/Most Prominent */}
              <button
                onClick={() => onAttendJob(job)}
                className="px-10 py-3 rounded-lg text-base font-semibold bg-[#0A8C9D] text-white hover:bg-[#097280] transition-colors shadow-lg"
              >
                Attend Job
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}