import { supabase } from '../lib/supabase';
import { JobRequest } from '../types/job';

export const jobService = {
    // Fetch all jobs
    async fetchJobs(): Promise<JobRequest[]> {
        const { data, error } = await supabase
            .from('jobs')
            .select(`
        *,
        requester:requester_id (
          id,
          full_name,
          employee_id,
          department,
          designation,
          contact_number,
          email
        ),
        technician:assigned_technician_id (
          id,
          full_name
        ),
        feedback:feedback(*),
        job_photos:job_photos(*)
      `)
            .order('submitted_at', { ascending: false });

        if (error) {
            console.error('Error fetching jobs:', error);
            throw error;
        }

        // Map Supabase result to JobRequest interface
        return data.map((job: any) => ({
            id: job.id,
            title: job.title,
            location: job.location,
            severity: job.priority,
            category: job.category || '',
            description: job.description,
            isAcknowledged: job.is_acknowledged,
            acknowledgedAt: job.acknowledged_at,
            status: job.status,
            requester: job.requester?.full_name || 'Unknown',
            requesterId: job.requester?.id,
            employeeCode: job.requester?.employee_id || '',
            designation: job.requester?.designation || '',
            department: job.requester?.department || '',
            contactNumber: job.requester?.contact_number || '',
            assignedTechnician: job.technician?.full_name,
            timestamp: job.submitted_at,
            attendedTime: job.attended_at,
            completedTime: job.completed_at,
            closedAt: job.closed_at,
            workRemarks: job.work_remarks,
            additionalComments: job.additional_comments,
            photos: job.job_photos?.map((p: any) => p.photo_url) || [],
            isDelayed: false, // You might want to calculate this based on dates
            possibleCompletionDate: job.expected_completion_dates?.length > 0 ? job.expected_completion_dates[job.expected_completion_dates.length - 1] : undefined,
            expectedCompletionDates: job.expected_completion_dates || [],
            feedback: job.feedback ? {
                id: job.feedback.id,
                jobId: job.feedback.job_id,
                overallSatisfaction: job.feedback.overall_satisfaction,
                qualityOfWork: job.feedback.quality_of_work,
                timeliness: job.feedback.timeliness,
                comments: job.feedback.comments,
                wouldRecommend: job.feedback.would_recommend,
                createdAt: job.feedback.created_at
            } : undefined
        }));
    },

    // Create a new job
    async createJob(jobData: {
        title: string;
        description: string;
        location?: string;
        priority?: string;
        category?: string;
        requesterId: string; // UUID from profiles
    }) {
        // Generate a simple WO number (in a real app, do this DB side or better logic)
        const woNumber = `WO-${Date.now().toString().slice(-6)}`;

        const { data, error } = await supabase
            .from('jobs')
            .insert({
                wo_number: woNumber,
                title: jobData.title,
                description: jobData.description,
                location: jobData.location || 'Reception',
                priority: jobData.priority || 'Low',
                category: jobData.category || 'General',
                requester_id: jobData.requesterId,
                status: 'New'
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating job:', error);
            throw error;
        }

        return data;
    },

    // Update job details (assignment, status, etc)
    async updateJob(id: string, updates: any) {
        // Map camelCase updates to snake_case columns if needed
        const dbUpdates: any = {};
        if (updates.isAcknowledged !== undefined) dbUpdates.is_acknowledged = updates.isAcknowledged;
        if (updates.acknowledgedAt) dbUpdates.acknowledged_at = updates.acknowledgedAt;
        if (updates.status) dbUpdates.status = updates.status;
        if (updates.priority) dbUpdates.priority = updates.priority;
        if (updates.location) dbUpdates.location = updates.location;
        if (updates.category) dbUpdates.category = updates.category;
        if (updates.title) dbUpdates.title = updates.title;
        if (updates.description) dbUpdates.description = updates.description;
        if (updates.assignedTechnicianId) dbUpdates.assigned_technician_id = updates.assignedTechnicianId;

        // Handle names (though IDs are preferred)
        if (updates.assignedTechnician && !updates.assignedTechnicianId) {
            // This is a fallback if the frontend sends the name. 
            // Ideally we should lookup the ID, but for now we might just have to skip or handle differently.
            // If the DB column is a UUID, we CANNOT save a name there.
            // Let's check if the frontend is actually sending IDs soon.
        }

        // Dates - Ensure we convert to ISO if they are display strings
        const toIso = (dateStr: string) => {
            try {
                // If it's already ISO or a valid Date string, this should work
                return new Date(dateStr).toISOString();
            } catch (e) {
                return dateStr;
            }
        };

        if (updates.attendedTime) dbUpdates.attended_at = toIso(updates.attendedTime);
        if (updates.completedTime) dbUpdates.completed_at = toIso(updates.completedTime);
        if (updates.closedAt) dbUpdates.closed_at = toIso(updates.closedAt);
        if (updates.acknowledgedAt) dbUpdates.acknowledged_at = toIso(updates.acknowledgedAt);

        if (updates.possibleCompletionDate) dbUpdates.expected_completion_dates = [updates.possibleCompletionDate];
        if (updates.expectedCompletionDates) dbUpdates.expected_completion_dates = updates.expectedCompletionDates;
        if (updates.workRemarks) dbUpdates.work_remarks = updates.workRemarks;
        if (updates.additionalComments) dbUpdates.additional_comments = updates.additionalComments;

        const { data, error } = await supabase
            .from('jobs')
            .update(dbUpdates)
            .eq('id', id)
            .select();

        if (error) {
            console.error('Error updating job:', error);
            throw error;
        }

        return data;
    },

    // Upload photo
    async uploadJobPhoto(jobId: string, file: File, uploaderId: string) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${jobId}/${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        // 1. Upload to Storage Bucket 'job-evidence'
        // Ensure bucket exists in Supabase dashboard!
        const { error: uploadError } = await supabase.storage
            .from('job-evidence')
            .upload(filePath, file);

        if (uploadError) {
            console.error('Error uploading file:', uploadError);
            throw uploadError;
        }

        // 2. Insert record into job_photos
        const { data: publicUrlData } = supabase.storage
            .from('job-evidence')
            .getPublicUrl(filePath);

        const { data, error: dbError } = await supabase
            .from('job_photos')
            .insert({
                job_id: jobId,
                photo_url: publicUrlData.publicUrl,
                uploaded_by: uploaderId
            })
            .select()
            .single();

        if (dbError) {
            throw dbError;
        }

        return data;
    },

    /**
     * Subscribe to real-time updates for jobs
     */
    subscribeToJobs(onUpdate: (payload: any) => void) {
        return supabase
            .channel('jobs-channel')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'jobs' },
                (payload) => {
                    onUpdate(payload);
                }
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'job_photos' },
                (payload) => {
                    onUpdate(payload);
                }
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'feedback' },
                (payload) => {
                    onUpdate(payload);
                }
            )
            .subscribe();
    }
};
