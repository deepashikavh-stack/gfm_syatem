import { useState } from 'react';
import { X, ChevronLeft, Image, Mic, ChevronDown, User, Building2, Phone, Calendar, FileText, AlertCircle, MapPin, Wrench } from 'lucide-react';
import type { JobRequest } from '../App';
import { ImageWithFallback } from './figma/ImageWithFallback';
import backgroundImage from 'figma:asset/073d7677ade4de78ad63cd3bbefda4bb21795387.png';

interface JobCardDetailsProps {
  job: JobRequest;
  onClose: () => void;
  onAcknowledge: (id: string) => void;
  onAssignTechnician: (id: string, technician: string) => void;
  onSeverityChange: (id: string, severity: 'Low' | 'Medium' | 'High' | 'Critical') => void;
  onCategoryChange: (id: string, category: string) => void;
  onDescriptionChange: (id: string, description: string) => void;
  onAttendJob: (job: JobRequest) => void;
  onLocationChange?: (id: string, location: string) => void;
  onIssueTypeChange?: (id: string, issueType: string) => void;
}

export function JobCardDetails({
  job,
  onClose,
  onAcknowledge,
  onAssignTechnician,
  onSeverityChange,
  onCategoryChange,
  onDescriptionChange,
  onAttendJob,
  onLocationChange,
  onIssueTypeChange,
}: JobCardDetailsProps) {
  const [showSeverityDropdown, setShowSeverityDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showIssueTypeDropdown, setShowIssueTypeDropdown] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(job.location || '');
  const [selectedSeverity, setSelectedSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical' | ''>(job.severity || '');
  const [selectedCategory, setSelectedCategory] = useState(job.category || '');
  const [selectedIssueType, setSelectedIssueType] = useState(job.title || '');

  const locations = [
    'Canteen',
    'Office',
    'Classroom',
    'Washroom',
    'Lab',
    'Playground',
    'Corridor',
    'Grade 5-A',
    "Principal's Office",
    'Library',
    'Science Lab',
    'Staff Room',
    'Auditorium',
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

  const categories = ['Electrical', 'Plumbing', 'Mechanical', 'AC Maintenance', 'Cleaning', 'Carpentry', 'Painting', 'General Maintenance'];
  const severities: ('Low' | 'Medium' | 'High' | 'Critical')[] = ['Low', 'Medium', 'High', 'Critical'];

  const commonIssues = [
    'Broken Light',
    'Leaking Tap',
    'AC Not Working',
    'Door Lock Broken',
    'Window Broken',
    'Ceiling Fan Not Working',
    'Power Socket Not Working',
    'Toilet Flush Issue',
    'Water Cooler Not Working',
    'Projector Not Working',
    'Whiteboard Needs Cleaning',
    'Chair/Table Broken',
    'Floor Cleaning Required',
    'Wall Paint Peeling',
    'Drainage Blocked',
    'Roof Leakage',
    'Internet Connection Issue',
    'Computer Not Working',
    'Printer Issue',
    'CCTV Camera Issue',
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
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

  const handleSeveritySelect = (severity: 'Low' | 'Medium' | 'High' | 'Critical') => {
    setSelectedSeverity(severity);
    onSeverityChange(job.id, severity);
    setShowSeverityDropdown(false);
  };

  const handleLocationSelect = (location: string) => {
    setSelectedLocation(location);
    if (onLocationChange) {
      onLocationChange(job.id, location);
    }
    setShowLocationDropdown(false);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    onCategoryChange(job.id, category);
    setShowCategoryDropdown(false);
  };

  const handleIssueTypeSelect = (issueType: string) => {
    setSelectedIssueType(issueType);
    if (onIssueTypeChange) {
      onIssueTypeChange(job.id, issueType);
    }
    setShowIssueTypeDropdown(false);
  };

  // Check if severity is High or Critical for warning styling
  const isHighPriority = selectedSeverity === 'High' || selectedSeverity === 'Critical';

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
        <div className="bg-[#187377] text-white px-8 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="hover:bg-white/10 p-2 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h2 className="text-[22px] font-semibold">Job Card Details</h2>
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
          <div className="px-8 py-6 max-w-6xl mx-auto">
            {/* 1. REQUEST DETAILS - Compact & Muted */}
            <div className="bg-gray-50/80 backdrop-blur-sm rounded-lg p-5 mb-6 border border-gray-200/50">
              <h3 className="text-[13px] font-medium text-gray-500 mb-4 uppercase tracking-wide">Request Details</h3>
              
              <div className="grid grid-cols-4 gap-4 mb-4">
                {/* Requester Name */}
                <div className="flex items-start gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 mb-1">Requester</p>
                    <p className="text-[14px] text-gray-700">{job.requester}</p>
                  </div>
                </div>

                {/* Department */}
                <div className="flex items-start gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 mb-1">Department</p>
                    <p className="text-[14px] text-gray-700">{job.department}</p>
                  </div>
                </div>

                {/* Date Submitted */}
                <div className="flex items-start gap-2">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 mb-1">Date Submitted</p>
                    <p className="text-[14px] text-gray-700">
                      {new Date(job.timestamp).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                {/* Contact */}
                <div className="flex items-start gap-2">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 mb-1">Contact</p>
                    <p className="text-[14px] text-gray-700">{job.contactNumber}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. ISSUE DESCRIPTION - Primary Focus */}
            <div className={`relative bg-[#5BA5A8]/90 backdrop-blur-sm rounded-2xl p-8 mb-6 shadow-2xl border-2 ${
              isHighPriority ? 'border-red-400' : 'border-[#0A8C9D]/30'
            }`}>
              {/* Warning accent strip for High/Critical */}
              {isHighPriority && (
                <div className="absolute left-0 top-0 bottom-0 w-2 bg-red-500 rounded-l-2xl"></div>
              )}
              
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-7 h-7 text-white" />
                <h3 className="text-[16px] font-medium text-white uppercase tracking-wide">Job Description</h3>
                {isHighPriority && (
                  <span className="ml-auto px-3 py-1 bg-red-500 text-white text-[12px] font-semibold rounded-full flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {selectedSeverity} Priority
                  </span>
                )}
              </div>
              
              <div className="bg-white/95 rounded-xl p-6">
                <p className="text-[16px] text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {job.description}
                </p>
              </div>
            </div>

            {/* 3. UPLOADED MEDIA - Below Description */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 mb-6 shadow-lg border border-gray-200/50">
              <h3 className="text-[14px] font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <Image className="w-5 h-5 text-gray-500" />
                Uploaded Media
              </h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center gap-2 bg-gray-50/50">
                <Image className="w-8 h-8 text-gray-400" />
                <span className="text-[13px] text-gray-500">No media uploaded</span>
              </div>
            </div>

            {/* 4. JOB CLASSIFICATION (Editable) */}
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 mb-6 shadow-xl border border-white/50">
              <h3 className="text-[18px] font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <Wrench className="w-6 h-6 text-[#0A8C9D]" />
                Job Classification
              </h3>

              <div className="grid grid-cols-3 gap-6">
                {/* Category Dropdown */}
                <div className="relative">
                  <label className="block text-[13px] text-gray-700 mb-2 font-medium">Category</label>
                  <button
                    onClick={() => {
                      setShowCategoryDropdown(!showCategoryDropdown);
                      setShowSeverityDropdown(false);
                      setShowLocationDropdown(false);
                      setShowIssueTypeDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-3 border-2 rounded-xl transition-all flex items-center justify-between ${
                      selectedCategory
                        ? 'border-[#0A8C9D] bg-[#0A8C9D]/5 text-gray-900'
                        : 'border-gray-300 bg-white text-gray-500 hover:border-[#0A8C9D]'
                    }`}
                  >
                    <span className="text-[15px] font-medium">
                      {selectedCategory || 'Select Category'}
                    </span>
                    <ChevronDown className={`w-5 h-5 transition-transform ${showCategoryDropdown ? 'rotate-180' : ''} ${
                      selectedCategory ? 'text-[#0A8C9D]' : 'text-gray-400'
                    }`} />
                  </button>
                  {showCategoryDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-[#0A8C9D] rounded-xl shadow-2xl z-50 max-h-64 overflow-y-auto">
                      {categories.map((category) => (
                        <button
                          key={category}
                          onClick={() => handleCategorySelect(category)}
                          className="w-full text-left px-4 py-3 hover:bg-[#0A8C9D]/10 text-[15px] text-gray-900 transition-colors border-b border-gray-100 last:border-0"
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Severity Dropdown */}
                <div className="relative">
                  <label className="block text-[13px] text-gray-700 mb-2 font-medium">Severity</label>
                  <button
                    onClick={() => {
                      setShowSeverityDropdown(!showSeverityDropdown);
                      setShowCategoryDropdown(false);
                      setShowLocationDropdown(false);
                      setShowIssueTypeDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-3 border-2 rounded-xl transition-all flex items-center justify-between ${
                      selectedSeverity
                        ? `${getSeverityColor(selectedSeverity)} border-transparent`
                        : 'border-gray-300 bg-white text-gray-500 hover:border-[#0A8C9D]'
                    }`}
                  >
                    <span className="text-[15px] font-medium">
                      {selectedSeverity || 'Select Severity'}
                    </span>
                    <ChevronDown className={`w-5 h-5 transition-transform ${showSeverityDropdown ? 'rotate-180' : ''} ${
                      selectedSeverity ? 'text-white' : 'text-gray-400'
                    }`} />
                  </button>
                  {showSeverityDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-[#0A8C9D] rounded-xl shadow-2xl z-50 overflow-hidden">
                      {severities.map((severity) => (
                        <button
                          key={severity}
                          onClick={() => handleSeveritySelect(severity)}
                          className="w-full text-left px-4 py-3 hover:bg-[#0A8C9D]/10 text-[15px] text-gray-900 transition-colors border-b border-gray-100 last:border-0"
                        >
                          {severity}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Location Dropdown */}
                <div className="relative">
                  <label className="block text-[13px] text-gray-700 mb-2 font-medium">Location</label>
                  <button
                    onClick={() => {
                      setShowLocationDropdown(!showLocationDropdown);
                      setShowCategoryDropdown(false);
                      setShowSeverityDropdown(false);
                      setShowIssueTypeDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-3 border-2 rounded-xl transition-all flex items-center justify-between ${
                      selectedLocation
                        ? 'border-[#0A8C9D] bg-[#0A8C9D]/5 text-gray-900'
                        : 'border-gray-300 bg-white text-gray-500 hover:border-[#0A8C9D]'
                    }`}
                  >
                    <span className="text-[15px] font-medium">
                      {selectedLocation || 'Select Location'}
                    </span>
                    <ChevronDown className={`w-5 h-5 transition-transform ${showLocationDropdown ? 'rotate-180' : ''} ${
                      selectedLocation ? 'text-[#0A8C9D]' : 'text-gray-400'
                    }`} />
                  </button>
                  {showLocationDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-[#0A8C9D] rounded-xl shadow-2xl z-50 max-h-64 overflow-y-auto">
                      {locations.map((location) => (
                        <button
                          key={location}
                          onClick={() => handleLocationSelect(location)}
                          className="w-full text-left px-4 py-3 hover:bg-[#0A8C9D]/10 text-[15px] text-gray-900 transition-colors border-b border-gray-100 last:border-0"
                        >
                          {location}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Second Row - Common Issue Type */}
              <div className="mt-6">
                <div className="relative max-w-md">
                  <label className="block text-[13px] text-gray-700 mb-2 font-medium">Common Issue Type</label>
                  <button
                    onClick={() => {
                      setShowIssueTypeDropdown(!showIssueTypeDropdown);
                      setShowCategoryDropdown(false);
                      setShowSeverityDropdown(false);
                      setShowLocationDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-3 border-2 rounded-xl transition-all flex items-center justify-between ${
                      selectedIssueType
                        ? 'border-[#0A8C9D] bg-[#0A8C9D]/5 text-gray-900'
                        : 'border-gray-300 bg-white text-gray-500 hover:border-[#0A8C9D]'
                    }`}
                  >
                    <span className="text-[15px] font-medium">
                      {selectedIssueType || 'Select Common Issue'}
                    </span>
                    <ChevronDown className={`w-5 h-5 transition-transform ${showIssueTypeDropdown ? 'rotate-180' : ''} ${
                      selectedIssueType ? 'text-[#0A8C9D]' : 'text-gray-400'
                    }`} />
                  </button>
                  {showIssueTypeDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-[#0A8C9D] rounded-xl shadow-2xl z-50 max-h-64 overflow-y-auto">
                      {commonIssues.map((issue) => (
                        <button
                          key={issue}
                          onClick={() => handleIssueTypeSelect(issue)}
                          className="w-full text-left px-4 py-3 hover:bg-[#0A8C9D]/10 text-[15px] text-gray-900 transition-colors border-b border-gray-100 last:border-0"
                        >
                          {issue}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 5. ACTIONS - After Issue + Media */}
            <div className="flex gap-4 justify-center pb-4">
              {/* Print Job Card - Tertiary/Outline */}
              <button
                onClick={() => {
                  // Print functionality
                  window.print();
                }}
                className="px-8 py-4 bg-transparent text-white rounded-xl hover:bg-white/20 transition-all border-2 border-white font-semibold shadow-lg hover:shadow-xl min-w-[220px]"
              >
                Print Job Card
              </button>

              {/* Acknowledge Request - Secondary */}
              {!job.isAcknowledged ? (
                <button
                  onClick={() => onAcknowledge(job.id)}
                  className="px-8 py-4 bg-white text-gray-800 rounded-xl hover:bg-gray-50 transition-all border-2 border-gray-300 font-semibold shadow-lg hover:shadow-xl min-w-[220px]"
                >
                  Acknowledge Request
                </button>
              ) : (
                <div className="px-8 py-4 bg-green-50 text-green-700 rounded-xl border-2 border-green-200 font-semibold flex items-center justify-center gap-2 shadow-lg min-w-[220px]">
                  <span>✓</span>
                  Request Acknowledged
                </div>
              )}

              {/* Attend Job - Primary */}
              <button
                onClick={() => onAttendJob(job)}
                className="px-8 py-4 bg-[#0A8C9D] text-white rounded-xl hover:bg-[#097280] transition-all shadow-xl hover:shadow-2xl font-semibold transform hover:scale-105 min-w-[220px]"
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