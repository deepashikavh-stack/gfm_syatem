
import { feedbackService } from './src/services/feedbackService';
import { jobService } from './src/services/jobService';

async function testFeedback() {
    try {
        const jobs = await jobService.fetchJobs();
        const closedJob = jobs.find(j => j.status === 'Closed' && !j.feedback);

        if (!closedJob) {
            console.log("No closed jobs without feedback found to test with.");
            return;
        }

        console.log(`Testing feedback for job: ${closedJob.id}`);

        await feedbackService.submitFeedback({
            jobId: closedJob.id,
            overallSatisfaction: 5,
            qualityOfWork: 4,
            timeliness: 5,
            comments: "Excellent work! (Test Feedback)",
            wouldRecommend: 'yes'
        });

        console.log("Feedback submitted successfully!");

        const updatedJobs = await jobService.fetchJobs();
        const verifiedJob = updatedJobs.find(j => j.id === closedJob.id);
        console.log("Verified job feedback:", verifiedJob?.feedback);
    } catch (err) {
        console.error("Test failed:", err);
    }
}

testFeedback();
