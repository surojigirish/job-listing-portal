import express from 'express';
import Job from '../models/job.js';
import Application from '../models/application.js';
import User from '../models/user.js';

const router = express.Router();

// Jobseeker dashboard route
router.get('/seeker/:userId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).select('-password');

        const applications = await Application.find({ applicant: req.params.userId })
            .populate('job');

            res.status(200).json({
                user,
                applications
            });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching dashboard data', error });
    }
});

// Employer dashboard route
router.get('/employer/:employerId', async (req, res) => {
    try {
        const jobs = await Job.find({
            postedBy: req.params.employerId
        });

        const jobIds = jobs.map(job => job._id);

        const applications = await Application.find({
            job: { $in: jobIds }
        });

        res.status(200).json({
            totalJobs: jobs.length,
            totalApplications: applications.length,
            jobs,
            applications
        });
        
    } catch (error) {
        res.status(500).json({ message: 'Error fetching dashboard data', error });
    }
});
        
export default router;

