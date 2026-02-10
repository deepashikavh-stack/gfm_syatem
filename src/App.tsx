import { useState, useEffect } from 'react';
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
import { AcknowledgeModal } from './components/AcknowledgeModal';
import { notificationService } from './services/notificationService';
import './styles/globals.css';

import { JobRequest, Alert } from './types/job';
export type { JobRequest, Alert };
import { jobService } from './services/jobService';
import { authService } from './services/authService';


import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { BSMView } from './components/BSMView';
import { SAPView } from './components/SAPView';
import { SettingsView } from './components/SettingsView';
import { ProjectsView } from './components/ProjectsView'; // Added
import { Login } from './components/auth/Login';
import { ProfileSetup } from './components/auth/ProfileSetup';
import { UserProfile } from './components/UserProfile';
import { ProfileDropdown } from './components/ProfileDropdown';
import { User as UserIcon } from 'lucide-react';

function MainApp() {
  const { user, isLoading, logout } = useAuth();
  const [setupEmployeeId, setSetupEmployeeId] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'assets' | 'requesterDashboard' | 'jobCardDetails' | 'attendJobDetails' | 'reports' | 'chatGuardUDS' | 'bsm' | 'sap' | 'settings' | 'profile' | 'projects'>('dashboard');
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

  const [jobRequests, setJobRequests] = useState<JobRequest[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Load jobs from Supabase and subscribe to changes
  useEffect(() => {
    const loadJobs = async () => {
      if (!user) return; // Don't fetch if not logged in

      try {
        setFetchError(null);
        const jobs = await jobService.fetchJobs();
        // Always refresh state with Supabase data (even if empty) to ensure consistency
        setJobRequests(jobs);
      } catch (err: any) {
        console.error("Failed to load jobs", err);
        setFetchError(err.message || 'Failed to connect to Supabase');
      }
    };

    loadJobs();

    // Subscribe to realtime changes
    const subscription = jobService.subscribeToJobs((payload) => {
      console.log("Realtime update received:", payload);
      loadJobs();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [user]); // Reload when user changes

  const [filters, setFilters] = useState({
    severity: 'All',
    location: 'All',
    category: 'All',
  });



  const handleSubmit = async (data: { issue: string; photos: File[] }) => {
    if (!user || !user.id) {
      setToastMessage("User profile not ready. Please try again.");
      setShowToast(true);
      return;
    }

    try {
      const profileId = user.id;

      // 2. Create Job
      const newJob = await jobService.createJob({
        title: data.issue.substring(0, 50) + (data.issue.length > 50 ? '...' : ''),
        description: data.issue,
        requesterId: profileId,
        priority: 'Low', // Default
        category: 'General',
        location: 'Reception'
      });

      // 3. Upload Photos
      if (data.photos.length > 0) {
        for (const photo of data.photos) {
          await jobService.uploadJobPhoto(newJob.id, photo, profileId);
        }
      }

      // Refresh list
      const updatedJobs = await jobService.fetchJobs();
      setJobRequests(updatedJobs);

    } catch (err: any) {
      console.error("Failed to save job", err);
      setToastMessage("Error saving job: " + (err.message || "Unknown error"));
      setShowToast(true);
    }

    setShowSubmitToast(true);
    setTimeout(() => {
      setShowSubmitToast(false);
      setIsSubmitted(true);
    }, 2000);
  };


  const [acknowledgeModalOpen, setAcknowledgeModalOpen] = useState(false);
  const [jobToAcknowledge, setJobToAcknowledge] = useState<JobRequest | null>(null);

  // ...

  const handleAcknowledge = (id: string) => {
    const job = jobRequests.find(j => j.id === id);
    if (job) {
      setJobToAcknowledge(job);
      setAcknowledgeModalOpen(true);
    }
  };

  const confirmAcknowledge = async (message: string) => {
    if (!jobToAcknowledge) return;

    const id = jobToAcknowledge.id;
    const acknowledgedAt = new Date().toISOString();

    try {
      // 1. Update Job Status
      await jobService.updateJob(id, {
        isAcknowledged: true,
        acknowledgedAt: acknowledgedAt,
        status: 'Acknowledged'
      });

      // 2. Create Notification
      if (jobToAcknowledge.requesterId) {
        await notificationService.createNotification({
          user_id: jobToAcknowledge.requesterId,
          job_id: id,
          title: 'Request Acknowledged',
          message: message || `Your request (#${id.slice(0, 8)}) has been acknowledged.`,
          type: 'acknowledgement'
        });
      }

      // 3. Update Local State
      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? {
            ...job,
            isAcknowledged: true,
            acknowledgedAt: acknowledgedAt,
            status: 'Acknowledged'
          } : job
        )
      );

      setAcknowledgeModalOpen(false);
      setJobToAcknowledge(null);

      setToastMessage('Request Acknowledged and Notification Sent');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    } catch (err: any) {
      console.error("Failed to acknowledge job", err);
      setToastMessage(`Error: ${err.message || 'Failed to acknowledge job'}`);
      setShowToast(true);
    }
  };

  const handleAssignTechnician = async (id: string, technician: string) => {
    const assignedDate = technician ? new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }) : undefined;

    // Find technician ID if possible? currently passing name.
    // Ideally we pass ID. For now assuming we just update the field.
    try {
      // Map assignedTechnician to the database field name
      await jobService.updateJob(id, { assignedTechnician: technician });

      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, assignedTechnician: technician, assignedDate } : job
        )
      );
    } catch (err) {
      console.error("Failed to assign technician", err);
    }
  };

  const handleSeverityChange = async (id: string, severity: 'Low' | 'Medium' | 'High' | 'Critical') => {
    try {
      await jobService.updateJob(id, { priority: severity });
      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, severity } : job
        )
      );
    } catch (err) {
      console.error("Failed to update severity", err);
    }
  };

  const handleLocationChange = async (id: string, location: string) => {
    try {
      await jobService.updateJob(id, { location });
      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, location } : job
        )
      );
    } catch (err) {
      console.error("Failed to update location", err);
    }
  };

  const handleCategoryChange = async (id: string, category: string) => {
    try {
      await jobService.updateJob(id, { category });
      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, category } : job
        )
      );
    } catch (err) {
      console.error("Failed to update category", err);
    }
  };

  const handleDescriptionChange = async (id: string, description: string) => {
    try {
      await jobService.updateJob(id, { description });
      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, description } : job
        )
      );
    } catch (err) {
      console.error("Failed to update description", err);
    }
  };

  const handleIssueTypeChange = async (id: string, issueType: string) => {
    try {
      await jobService.updateJob(id, { title: issueType });
      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, title: issueType } : job
        )
      );
    } catch (err) {
      console.error("Failed to update issue type", err);
    }
  };

  const handleJobClick = (job: JobRequest) => {
    setSelectedJobId(job.id);
    setCurrentView('jobCardDetails');
  };

  const handleAttendJobClick = (job: JobRequest) => {
    setAttendJobId(job.id);
    setCurrentView('attendJobDetails');
  };

  const handleJobAttended = async (id: string, timestamp: string) => {
    try {
      // Ensure we use ISO string for DB
      const isoTimestamp = timestamp.includes('T') ? timestamp : new Date(timestamp).toISOString();
      await jobService.updateJob(id, { attendedTime: isoTimestamp, status: 'In Progress' });

      // Notify Requester
      if (job?.requesterId) {
        await notificationService.createNotification({
          user_id: job.requesterId,
          job_id: id,
          title: 'Technician Attended',
          message: `Technician has arrived and started working on your request: "${job.title}"`,
          type: 'status_update'
        });
      }

      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, attendedTime: timestamp, status: 'In Progress' } : job
        )
      );
    } catch (err) {
      console.error("Failed to mark job as attended", err);
    }
  };

  const handleJobCompleted = async (id: string, timestamp: string, isDelayed: boolean, possibleCompletionDate: string) => {
    try {
      // Ensure we use ISO string for DB
      const isoTimestamp = timestamp.includes('T') ? timestamp : new Date(timestamp).toISOString();

      await jobService.updateJob(id, {
        completedTime: isoTimestamp,
        status: 'Completed',
        possibleCompletionDate: possibleCompletionDate
      });

      // Notify Requester
      const job = jobRequests.find(j => j.id === id);
      if (job?.requesterId) {
        await notificationService.createNotification({
          user_id: job.requesterId,
          job_id: id,
          title: 'Job Completed',
          message: `Your request "${job.title}" has been completed.`,
          type: 'status_update'
        });
      }

      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? {
            ...job,
            completedTime: timestamp,
            status: 'Completed',
            isDelayed,
            possibleCompletionDate
          } : job
        )
      );

      // Add delayed job alert (local only, or we could save alerts to DB too)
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
    } catch (err) {
      console.error("Failed to complete job", err);
    }
  };

  const handleCloseJob = async (id: string) => {
    const closedAt = new Date().toISOString();
    const job = jobRequests.find(j => j.id === id);
    try {
      await jobService.updateJob(id, {
        status: 'Closed',
        closedAt: closedAt
      });

      // Notify Requester
      if (job?.requesterId) {
        await notificationService.createNotification({
          user_id: job.requesterId,
          job_id: id,
          title: 'Job Closed',
          message: `Your request "${job.title}" has been closed.`,
          type: 'status_update'
        });
      }

      // Update job status to "Closed"
      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, status: 'Closed', closedAt: closedAt } : job
        )
      );

      setToastMessage('Job closed successfully. Requester has been notified.');
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        setAttendJobId(null);
        // Navigate back to Dashboard
        setCurrentView('dashboard');
      }, 2000);
    } catch (err) {
      console.error("Failed to close job", err);
    }
  };

  const handlePrintJobCard = (id: string) => {
    setToastMessage('Job Card sent to printer');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleClassificationUpdate = async (id: string, data: {
    category?: string;
    severity?: 'Low' | 'Medium' | 'High' | 'Critical';
    location?: string;
  }) => {
    try {
      // Map severity to priority for DB
      const dbData: any = { ...data };
      if (data.severity) {
        dbData.priority = data.severity;
        delete dbData.severity;
      }

      await jobService.updateJob(id, dbData);

      setJobRequests(prev =>
        prev.map(job =>
          job.id === id ? { ...job, ...data } : job
        )
      );
    } catch (err) {
      console.error("Failed to update classification", err);
    }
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

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading System...</div>;
  }

  // Handle case where no user is logged in - Show Login or Profile Setup
  if (!user) {
    if (setupEmployeeId) {
      return <ProfileSetup employeeId={setupEmployeeId} onComplete={() => setSetupEmployeeId(null)} />;
    }
    return <Login onFirstTimeSetup={(employeeId) => setSetupEmployeeId(employeeId)} />;
  }

  // Common Views (Profile, Settings) should take precedence over role-specific dashboards
  // However, for REQUESTER, these are integrated into the RequesterDashboard
  if (currentView === 'profile' && user.role !== 'REQUESTER') {
    return (
      <div className="w-full h-full min-h-screen overflow-y-auto bg-gray-50 flex flex-col">
        <div className="relative flex-1">
          <UserProfile />
          <button
            onClick={() => setCurrentView(user.role === 'ADMIN' ? 'dashboard' : 'requesterDashboard')}
            className="fixed top-8 left-8 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md hover:bg-white transition-colors border border-gray-200 z-50"
            title="Back"
          >
            <span className="sr-only">Back</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          </button>
        </div>
      </div>
    );
  }

  if (currentView === 'settings' && user.role !== 'REQUESTER') {
    return (
      <div className="w-full h-full min-h-screen overflow-y-auto bg-gray-50 flex flex-col">
        <div className="relative flex-1">
          <SettingsView />
          <button
            onClick={() => setCurrentView(user.role === 'ADMIN' ? 'dashboard' : 'requesterDashboard')}
            className="fixed top-8 left-8 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md hover:bg-white transition-colors border border-gray-200 z-50"
            title="Back"
          >
            <span className="sr-only">Back</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          </button>
        </div>
      </div>
    );
  }

  // Handle Admin
  if (user?.role === 'ADMIN') {
    return (
      <div className="w-full min-h-screen overflow-x-hidden relative">

        <AdminDashboard onNavigate={(view) => setCurrentView(view as any)} />
      </div>
    );
  }

  // Handle Requester
  if (user?.role === 'REQUESTER' && !isSubmitted && currentView !== 'requesterDashboard') {
    return (
      <div className="w-full min-h-screen overflow-x-hidden relative flex flex-col">

        {/* Background Image */}
        <div className="fixed inset-0">
          <ImageWithFallback
            src={backgroundImage}
            alt="School Building"
            className="w-full h-full object-cover"
          />
          {/* Teal Overlay */}
          <div className="absolute inset-0 bg-[#5BA5A8]/40"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 min-h-screen flex flex-col overflow-hidden">
          {/* Top Bar with Logo and Profile */}
          <div className="px-4 md:px-8 py-4 flex items-center justify-between flex-shrink-0">
            {/* Logo */}
            <div className="bg-white rounded-lg px-2 py-1 shadow-md">
              <ImageWithFallback
                src={image_7da84b5fd9027eb803db5258e7e18b2f8d268dc0}
                alt="NEXTGEN Logo"
                className="h-16 w-auto object-contain"
              />
            </div>

            {/* Center Title */}
            <div className="text-center mx-4">
              <h1 className="text-[rgb(240,247,247)] text-xl md:text-2xl lg:text-[32px] font-bold leading-tight shadow-black/10 drop-shadow-md">
                Nextgen Facility Management<br />(Private) Limited
              </h1>
            </div>

            {/* Profile Section */}
            <ProfileDropdown
              onNavigate={(view: any) => {
                if (view === 'profile' || view === 'settings' || view === 'dashboard') {
                  setCurrentView(view);
                  setIsSubmitted(true); // Trigger requester dashboard/portal
                } else {
                  setCurrentView(view);
                }
              }}
              trigger={
                <div className="flex flex-col items-center gap-1 cursor-pointer group">
                  <div className="w-12 h-12 rounded-full bg-white shadow-md overflow-hidden group-hover:ring-2 group-hover:ring-[#5BA5A8] transition-all">
                    {user?.profileImage ? (
                      <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <ImageWithFallback
                        src={profileImage}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <span className="text-white text-xs font-bold drop-shadow-md">
                    {user?.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'NA'}
                  </span>
                </div>
              }
            />
          </div >



          {/* Main Card - Vertically Centered */}
          < div className="flex-1 flex items-center justify-center px-4 md:px-8 pb-8 overflow-hidden" >
            <SubmissionCard onSubmit={handleSubmit} userName={user?.fullName} />
          </div >
        </div >

        {/* Submit Toast */}
        < Toast message="Submitted" isVisible={showSubmitToast} />
      </div >
    );
  }

  // Handle Requester Dashboard View (after submission or if explicitly navigated)
  if (user?.role === 'REQUESTER' && currentView !== 'jobCardDetails' && (isSubmitted || currentView === 'requesterDashboard')) {
    return (
      <div className="w-full min-h-screen overflow-x-hidden relative">

        <RequesterDashboard
          jobRequests={jobRequests}
          initialView={currentView === 'profile' ? 'profile' : currentView === 'settings' ? 'settings' : 'dashboard'}
          onRateService={(jobId) => setSatisfactionJobId(jobId)}
          onJobClick={handleJobClick}
          onNavigate={(view: any) => {
            if (view === 'dashboard') {
              // For requester, 'dashboard' means going back to submission (or we can block it)
              // But typically they might want to go back to the submit screen?
              // Let's reset submission state to go back to "home"
              setIsSubmitted(false);
              setCurrentView('dashboard');
            } else {
              setCurrentView(view);
            }
          }}
        />
        {satisfactionJobId && (
          <CustomerSatisfactionForm
            job={jobRequests.find(j => j.id === satisfactionJobId)!}
            onClose={() => setSatisfactionJobId(null)}
          />
        )}
      </div>
    );
  }


  // Show Facility Manager Dashboard (Default for MANAGER or CUSTOM ROLES)
  // We need to inject permissions here to hide/show features
  // Ideally DesktopDashboard should accept permissions or we pass them down
  // For now, let's assume 'DesktopDashboard' handles the 'Dashboard' view.
  // We will handle Module Switching here based on currentView

  // NOTE: DesktopDashboard component likely needs updates to support dynamic sidebar
  // But for now we will just render based on currentView logic

  // If user doesn't have access to dashboard but is here, redirect?
  // Simply rendering based on view and permission check

  return (
    <div className="w-full h-screen overflow-hidden relative bg-gray-50">
      {fetchError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative z-[100] m-4" role="alert">
          <strong className="font-bold">Connection Error: </strong>
          <span className="block sm:inline">{fetchError}</span>
          <span className="block text-sm mt-1">Please check your internet connection or database configuration.</span>
        </div>
      )}


      {currentView === 'dashboard' && user?.permissions.dashboard && (
        <DesktopDashboard
          jobRequests={jobRequests}
          alerts={alerts}
          onJobClick={handleJobClick}
          onAttendJobClick={handleAttendJobClick}
          onNavigate={(view) => setCurrentView(view)}
        // Pass User to Dashboard to show correct sidebar items
        // We might need to modify DesktopDashboard to accept user permissions
        />
      )}

      {/* If view is dashboard but permission denied */}
      {currentView === 'dashboard' && !user?.permissions.dashboard && (
        <div className="flex h-full items-center justify-center text-gray-500">
          Access Denied to Dashboard
          <button onClick={() => setCurrentView('reports')} className="ml-4 text-blue-500">Try Reports</button>
        </div>
      )}

      {currentView === 'assets' && user?.permissions.assets && (
        <GFMAssets onNavigate={(view) => setCurrentView(view)} />
      )}

      {currentView === 'reports' && user?.permissions.reports && (
        <Reports
          jobRequests={jobRequests}
          onNavigate={(view) => setCurrentView(view)}
        />
      )}

      {currentView === 'bsm' && user?.permissions.bsm && (
        <BSMView />
      )}

      {currentView === 'sap' && user?.permissions.sap && (
        <SAPView />
      )}

      {/* Settings view is now handled above for consistency */}

      {/* Detail Views */}
      {currentView === 'jobCardDetails' && selectedJob && (
        <JobCardDetails
          job={selectedJob}
          isRequester={user?.role === 'REQUESTER'}
          onClose={() => {
            setSelectedJobId(null);
            if (user?.role === 'REQUESTER') {
              setCurrentView('requesterDashboard');
            } else {
              setCurrentView('dashboard');
            }
          }}
          onAcknowledge={handleAcknowledge}
          onAssignTechnician={handleAssignTechnician}
          onSeverityChange={handleSeverityChange}
          onCategoryChange={handleCategoryChange}
          onDescriptionChange={handleDescriptionChange}
          onLocationChange={handleLocationChange}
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
          currentUserId={user?.id}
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
      <AcknowledgeModal
        isOpen={acknowledgeModalOpen}
        onClose={() => setAcknowledgeModalOpen(false)}
        onConfirm={confirmAcknowledge}
        job={jobToAcknowledge}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}