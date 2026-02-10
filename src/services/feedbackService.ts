import { supabase } from '../lib/supabase';

export const feedbackService = {
    // Submit feedback
    async submitFeedback(feedback: {
        jobId: string;
        overallSatisfaction: number;
        qualityOfWork: number;
        timeliness: number;
        comments: string;
        wouldRecommend: 'yes' | 'no' | '';
    }) {
        const { data, error } = await supabase
            .from('feedback')
            .insert({
                job_id: feedback.jobId,
                overall_satisfaction: feedback.overallSatisfaction,
                quality_of_work: feedback.qualityOfWork,
                timeliness: feedback.timeliness,
                comments: feedback.comments,
                would_recommend: feedback.wouldRecommend || null
            })
            .select()
            .single();

        if (error) {
            console.error('Error submitting feedback:', error);
            throw error;
        }

        return data;
    }
};
