export interface Feedback {
    id: string;
    jobId: string;
    overallSatisfaction: number;
    qualityOfWork: number;
    timeliness: number;
    comments?: string;
    wouldRecommend?: 'yes' | 'no' | '';
    createdAt: string;
}

export interface JobRequest {
    id: string;
    title: string;
    location: string;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    category: string;
    description: string;
    isAcknowledged: boolean;
    acknowledgedAt?: string;
    assignedTechnician?: string;
    assignedDate?: string;
    requester: string;
    requesterId?: string;
    employeeCode: string;
    designation: string;
    department: string;
    contactNumber: string;
    attendedTime?: string;
    completedTime?: string;
    closedAt?: string;
    workRemarks?: string;
    additionalComments?: string;
    status?: string;
    timestamp: string;
    isDelayed?: boolean;
    possibleCompletionDate?: string;
    expectedCompletionDates?: string[];
    photos?: string[];
    feedback?: Feedback;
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
