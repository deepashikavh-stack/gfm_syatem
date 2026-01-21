import { useState } from 'react';
import { DesktopDashboard } from './components/DesktopDashboard';
import { GFMAssets } from './components/GFMAssets';
import { RequesterDashboard } from './components/RequesterDashboard';
import { JobCardDetails } from './components/JobCardDetails';
import { AttendJobDetails } from './components/AttendJobDetails';
import { Reports } from './components/Reports';
import { Toast } from './components/mobile/Toast';
import { CustomerSatisfactionForm } from './components/CustomerSatisfactionForm';
import { ChatGuardUDS } from './components/ChatGuardUDS';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { SubmissionCard } from './components/SubmissionCard';
import backgroundImage from 'figma:asset/073d7677ade4de78ad63cd3bbefda4bb21795387.png';
import image_7da84b5fd9027eb803db5258e7e18b2f8d268dc0 from 'figma:asset/7da84b5fd9027eb803db5258e7e18b2f8d268dc0.png';
import profileImage from 'figma:asset/65e00214e7968ab52a51f32b34a832ead85cef78.png';
import './styles/globals.css';

export interface JobRequest {
  id: string;
  title: string;
  location: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  category: string;
  description: string;
  isAcknowledged: boolean;
  assignedTechnician?: string;
  assignedDate?: string;
  requester: string;
  employeeCode: string;
  designation: string;
  department: string;
  contactNumber: string;
  attendedTime?: string;
  completedTime?: string;
  status?: 'Closed';
  timestamp: string;
  isDelayed?: boolean;
  possibleCompletionDate?: string;
}

export interface Alert {
  id: number;
  type: 'new_request' | 'technician_assigned' | 'job_ongoing' | 'job_completed' | 'delayed' | 'mrn_raised' | 'asset_service_due';
  title: string;
  subtitle?: string;
  time: string;
  jobId?: string;
  assetId?: string;
  assetName?: string;
  serviceDueDate?: string;
  priority?: 'neutral' | 'warning' | 'urgent';
  timestamp: number;
}

export default function App() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'assets' | 'requesterDashboard' | 'jobCardDetails' | 'attendJobDetails' | 'reports' | 'chatGuardUDS'>('dashboard');
  const [showSubmitToast, setShowSubmitToast] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [attendJobId, setAttendJobId] = useState<string | null>(null);
  const [satisfactionJobId, setSatisfactionJobId] = useState<string | null>(null);
  const [chatGuardJobId, setChatGuardJobId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: 1,
      type: 'new_request',
      title: 'New facility request received',
      subtitle: 'Broken Light - Classroom',
      time: '5 minutes ago',
      jobId: '1',
      timestamp: Date.now() - 5 * 60 * 1000,
    },
    {
      id: 2,
      type: 'delayed',
      title: 'Job #8 completed DELAYED',
      subtitle: 'Toilet Flush Issue',
      time: '15 minutes ago',
      jobId: '8',
      timestamp: Date.now() - 15 * 60 * 1000,
    },
    {
      id: 3,
      type: 'technician_assigned',
      title: 'Technician assigned to Job #4',
      subtitle: 'Floor Needs Cleaning',
      time: '1 hour ago',
      jobId: '4',
      timestamp: Date.now() - 60 * 60 * 1000,
    },
    {
      id: 4,
      type: 'job_completed',
      title: 'Job #7 completed successfully',
      subtitle: 'Door Lock Repair',
      time: '2 hours ago',
      jobId: '7',
      timestamp: Date.now() - 2 * 60 * 60 * 1000,
    },
    {
      id: 5,
      type: 'job_ongoing',
      title: 'Job #5 work in progress',
      subtitle: 'Projector Issue',
      time: '3 hours ago',
      jobId: '5',
      timestamp: Date.now() - 3 * 60 * 60 * 1000,
    },
    {
      id: 6,
      type: 'new_request',
      title: 'New facility request received',
      subtitle: 'Water Leakage - Washroom',
      time: '4 hours ago',
      jobId: '2',
      timestamp: Date.now() - 4 * 60 * 60 * 1000,
    },
  ]);
  const [alertIdCounter, setAlertIdCounter] = useState(7);
  const [filters, setFilters] = useState({
    severity: 'All',
    location: 'All',
    category: 'All',
  });
  
  const [jobRequests, setJobRequests] = useState<JobRequest[]>([
    {
      id: '1',
      title: 'Broken Light',
      location: 'Classroom',
      severity: 'Medium',
      category: '',
      description: 'Fluorescent light fixture in Room 201 is not working. Students are having difficulty seeing the board.',
      isAcknowledged: false,
      requester: 'John Doe',
      employeeCode: 'EMP-2045',
      designation: 'Teacher',
      department: 'Science Department',
      contactNumber: '+92-300-1234567',
      timestamp: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Water Leakage',
      location: 'Washroom',
      severity: 'Critical',
      category: '',
      description: 'Severe water leak from ceiling in boys washroom on 2nd floor. Water pooling on floor.',
      isAcknowledged: false,
      requester: 'Jane Smith',
      employeeCode: 'EMP-3012',
      designation: 'Janitor',
      department: 'Maintenance',
      contactNumber: '+92-301-9876543',
      timestamp: new Date().toISOString(),
    },
    {
      id: '3',
      title: 'AC Not Working',
      location: 'Office',
      severity: 'High',
      category: '',
      description: 'Air conditioning unit in main office stopped cooling. Temperature is getting uncomfortable.',
      isAcknowledged: false,
      requester: 'Alice Johnson',
      employeeCode: 'EMP-1156',
      designation: 'Administrative Assistant',
      department: 'Administration',
      contactNumber: '+92-333-5554321',
      timestamp: new Date().toISOString(),
    },
    {
      id: '4',
      title: 'Floor Needs Cleaning',
      location: 'Corridor',
      severity: 'Low',
      category: 'Cleaning',
      description: 'Main corridor floor has accumulated dirt and needs mopping. No urgent safety concern.',
      isAcknowledged: true,
      requester: 'Bob Brown',
      employeeCode: 'EMP-2189',
      designation: 'Security Guard',
      department: 'Security',
      contactNumber: '+92-345-7778889',
      timestamp: new Date().toISOString(),
    },
    {
      id: '5',
      title: 'Projector Issue',
      location: 'Lab',
      severity: 'Medium',
      category: '',
      description: 'Computer lab projector shows distorted image. Cannot conduct presentations properly.',
      isAcknowledged: false,
      requester: 'Charlie Davis',
      employeeCode: 'EMP-3401',
      designation: 'Lab Coordinator',
      department: 'IT Department',
      contactNumber: '+92-321-6665544',
      timestamp: new Date().toISOString(),
    },
    {
      id: '6',
      title: 'Broken Swing',
      location: 'Playground',
      severity: 'High',
      category: '',
      description: 'Swing set chain is broken and dangling. Safety hazard for children.',
      isAcknowledged: false,
      requester: 'Diana Evans',
      employeeCode: 'EMP-4567',
      designation: 'PE Teacher',
      department: 'Sports Department',
      contactNumber: '+92-310-2223344',
      timestamp: new Date().toISOString(),
    },
  ]);

  const handleSubmit = () => {
    setShowSubmitToast(true);
    setTimeout(() => {
      setShowSubmitToast(false);
      setIsSubmitted(true);
    }, 2000);
  };

  const handleAcknowledge = (id: string) => {
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, isAcknowledged: true } : job
      )
    );
    setToastMessage('Request Acknowledged and Notification Sent');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleAssignTechnician = (id: string, technician: string) => {
    const assignedDate = technician ? new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }) : undefined;
    
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, assignedTechnician: technician, assignedDate } : job
      )
    );
  };

  const handleSeverityChange = (id: string, severity: 'Low' | 'Medium' | 'High' | 'Critical') => {
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, severity } : job
      )
    );
  };

  const handleCategoryChange = (id: string, category: string) => {
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, category } : job
      )
    );
  };

  const handleDescriptionChange = (id: string, description: string) => {
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, description } : job
      )
    );
  };

  const handleIssueTypeChange = (id: string, issueType: string) => {
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, title: issueType } : job
      )
    );
  };

  const handleJobClick = (job: JobRequest) => {
    setSelectedJobId(job.id);
    setCurrentView('jobCardDetails');
  };

  const handleAttendJobClick = (job: JobRequest) => {
    setAttendJobId(job.id);
    setCurrentView('attendJobDetails');
  };

  const handleJobAttended = (id: string, timestamp: string) => {
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, attendedTime: timestamp } : job
      )
    );
  };

  const handleJobCompleted = (id: string, timestamp: string, isDelayed: boolean, possibleCompletionDate: string) => {
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { 
          ...job, 
          completedTime: timestamp,
          isDelayed,
          possibleCompletionDate 
        } : job
      )
    );
    
    // Add delayed job alert if job was completed late
    if (isDelayed) {
      const job = jobRequests.find(j => j.id === id);
      const newAlert: Alert = {
        id: alertIdCounter,
        type: 'delayed',
        title: `Job #${id} completed DELAYED`,
        subtitle: job?.title || 'Job',
        time: 'Just now',
        jobId: id,
        timestamp: Date.now()
      };
      setAlerts(prev => [newAlert, ...prev]);
      setAlertIdCounter(prev => prev + 1);
    }
    
    const delayMessage = isDelayed ? ' (Delayed - Completed after expected date)' : '';
    setToastMessage(`Job marked as completed successfully.${delayMessage}`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleCloseJob = (id: string) => {
    // Update job status to "Closed"
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, status: 'Closed' } : job
      )
    );
    
    setToastMessage('Job closed successfully. Requester has been notified.');
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
      setAttendJobId(null);
      // Navigate to Requester Dashboard
      setCurrentView('requesterDashboard');
    }, 2000);
  };

  const handlePrintJobCard = (id: string) => {
    setToastMessage('Job Card sent to printer');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleClassificationUpdate = (id: string, data: {
    category?: string;
    severity?: 'Low' | 'Medium' | 'High' | 'Critical';
    location?: string;
  }) => {
    setJobRequests(prev =>
      prev.map(job =>
        job.id === id ? { ...job, ...data } : job
      )
    );
  };

  const filteredRequests = jobRequests.filter(job => {
    if (filters.severity !== 'All' && job.severity !== filters.severity) return false;
    if (filters.location !== 'All' && job.location !== filters.location) return false;
    if (filters.category !== 'All' && job.category !== filters.category) return false;
    return true;
  });

  const stats = {
    total: jobRequests.length,
    pending: jobRequests.filter(j => !j.isAcknowledged && !j.assignedTechnician).length,
    acknowledged: jobRequests.filter(j => j.isAcknowledged).length,
    completed: jobRequests.filter(j => j.assignedTechnician).length,
  };

  const selectedJob = selectedJobId ? jobRequests.find(job => job.id === selectedJobId) : null;
  const attendJob = attendJobId ? jobRequests.find(job => job.id === attendJobId) : null;
  const satisfactionJob = satisfactionJobId ? jobRequests.find(job => job.id === satisfactionJobId) : null;
  const chatGuardJob = chatGuardJobId ? jobRequests.find(job => job.id === chatGuardJobId) : null;

  // Show submission screen
  if (!isSubmitted) {
    return (
      <div className="w-[1440px] h-[900px] mx-auto overflow-hidden relative flex flex-col">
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
        <div className="relative z-10 h-full flex flex-col overflow-hidden">
          {/* Top Bar with Logo and Profile */}
          <div className="px-8 py-4 flex items-start justify-between flex-shrink-0">
            {/* Logo */}
            <div className="bg-white rounded-lg px-2 py-1 shadow-md">
              <ImageWithFallback
                src={image_7da84b5fd9027eb803db5258e7e18b2f8d268dc0}
                alt="NEXTGEN Logo"
                className="h-16 w-auto object-contain"
              />
            </div>

            {/* Profile Section */}
            <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-12 rounded-full bg-white shadow-md overflow-hidden">
                <ImageWithFallback
                  src={profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-gray-600 text-xs font-medium">NV</span>
            </div>
          </div>
          
          {/* Center Title */}
          <div className="px-8 py-2 text-center flex-shrink-0 bg-[rgba(85,173,211,0)]">
            <h1 className="text-[rgb(240,247,247)] text-2xl text-[32px] font-bold">
              Nextgen Facility Management<br />(Private) Limited
            </h1>
          </div>

          {/* Main Card - Vertically Centered */}
          <div className="flex-1 flex items-center justify-center px-8 pb-8 overflow-hidden">
            <SubmissionCard onSubmit={handleSubmit} />
          </div>
        </div>

        {/* Submit Toast */}
        <Toast message="Submitted" isVisible={showSubmitToast} />
      </div>
    );
  }

  // Show Facility Manager Dashboard
  return (
    <div className="w-[1440px] h-[900px] mx-auto overflow-hidden">
      {currentView === 'dashboard' && (
        <DesktopDashboard
          jobRequests={jobRequests}
          alerts={alerts}
          onJobClick={handleJobClick}
          onAttendJobClick={handleAttendJobClick}
          onNavigate={(view) => setCurrentView(view)}
        />
      )}
      {currentView === 'assets' && (
        <GFMAssets onNavigate={(view) => setCurrentView(view)} />
      )}
      {currentView === 'requesterDashboard' && (
        <RequesterDashboard
          jobRequests={jobRequests}
          onRateService={(jobId) => setSatisfactionJobId(jobId)}
          onNavigate={(view) => setCurrentView(view)}
        />
      )}
      {currentView === 'jobCardDetails' && selectedJob && (
        <JobCardDetails
          job={selectedJob}
          onClose={() => {
            setSelectedJobId(null);
            setCurrentView('dashboard');
          }}
          onAcknowledge={handleAcknowledge}
          onAssignTechnician={handleAssignTechnician}
          onSeverityChange={handleSeverityChange}
          onCategoryChange={handleCategoryChange}
          onDescriptionChange={handleDescriptionChange}
          onIssueTypeChange={handleIssueTypeChange}
          onAttendJob={(job) => {
            setSelectedJobId(null);
            setAttendJobId(job.id);
            setCurrentView('attendJobDetails');
          }}
        />
      )}
      {currentView === 'attendJobDetails' && attendJobId && (
        <AttendJobDetails
          job={jobRequests.find(j => j.id === attendJobId)!}
          onClose={() => {
            setAttendJobId(null);
            setCurrentView('dashboard');
          }}
          onJobAttended={handleJobAttended}
          onJobCompleted={handleJobCompleted}
          onCloseJob={handleCloseJob}
          onNavigateToRequester={() => setCurrentView('requesterDashboard')}
          onNavigateToAssets={() => {
            setAttendJobId(null);
            setCurrentView('assets');
          }}
          onCategoryChange={handleCategoryChange}
          onSeverityChange={handleSeverityChange}
        />
      )}
      {currentView === 'reports' && (
        <Reports
          jobRequests={jobRequests}
          onNavigate={(view) => setCurrentView(view)}
        />
      )}
      {currentView === 'chatGuardUDS' && chatGuardJob && (
        <ChatGuardUDS
          job={chatGuardJob}
          onClose={() => {
            setChatGuardJobId(null);
            setCurrentView('dashboard');
          }}
          onAcknowledge={handleAcknowledge}
          onAttendJob={(job) => {
            setChatGuardJobId(null);
            setAttendJobId(job.id);
            setCurrentView('attendJobDetails');
          }}
          onPrintJobCard={handlePrintJobCard}
          onClassificationUpdate={handleClassificationUpdate}
        />
      )}
      <Toast message={toastMessage} isVisible={showToast} />
      {satisfactionJob && (
        <CustomerSatisfactionForm 
          job={satisfactionJob}
          onClose={() => setSatisfactionJobId(null)}
        />
      )}
    </div>
  );
}