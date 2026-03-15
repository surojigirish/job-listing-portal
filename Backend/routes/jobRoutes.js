import express from 'express';
import Job from '../models/job.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';
import Application from '../models/application.js';

const router = express.Router();

// Create a new job posting (Admin only)
router.post('/', authMiddleware, roleMiddleware("employer"), async (req, res) => {
    try {
        const { title, description, company, location, salary } = req.body;

        const newJob = new Job({
            title,
            description,
            company,
            location,
            salary,
            postedBy: req.user.id,
        });

        console.log("req.user:", req.user);

        await newJob.save();

        res.status(201).json({
            message: 'Job Posted Successfully',
            job: newJob,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to post job',
            error: error.message,
        });
    }
});


// Get all job postings
router.get('/', async (req, res) => {
    try {
        const jobs = await Job.find().populate('postedBy', 'name email');
        res.status(200).json(jobs);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch jobs',
            error: error.message,
        });
    }
});




// Apply for a job (Seekers only)
router.post('/:id/apply', authMiddleware, roleMiddleware("jobseeker"), async (req, res) => {
    try {
        const jobId = req.params.id;
       
        // Check if already applied
        const existingApplication = await Application.findOne({ 
            job: jobId, 
            applicant: req.user.id });

        if (existingApplication) {
            return res.status(400).json({
                message: 'You have already applied for this job',
            });
        }

        const newApplication = new Application({
            job: jobId,
            applicant: req.user.id,
        });

        await newApplication.save();

        res.status(201).json({
            message: 'Application submitted successfully',
            application: newApplication,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to apply for job',
            error: error.message,
        });
    }
});


//View applications for a job (Admin only)
router.get('/:id/applicants', authMiddleware, roleMiddleware("employer"),
    async (req, res) => {
        try {
            const jobId = req.params.id;

            const applications = await Application.find({ job: jobId })
            .populate('applicant', 'name email')
            .populate('job', 'title company');

            res.status(200).json(applications);
        } catch (error) {
            res.status(500).json({
                message: 'Failed to fetch applications',    
                error: error.message,
            });
        }
    }
);


// Job Seeker can view their applications
router.get('/my-applications', authMiddleware, roleMiddleware("jobseeker"), async (req, res) => {
    try {
        const applications = await Application.find({ applicant: req.user.id })
        .populate('job', 'title company location salary')
        .populate('applicant', 'name email');

        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch your applications',
            error: error.message,
        });
    }
});


// Get a specific job posting by ID
router.get('/:id', async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('postedBy', 'name email');  

        if (!job) {
            const error = new Error('Job not found');
            error.status = 404;
            throw error;
        }

        res.status(200).json(job);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch job',
            error: error.message,
        });
    }
});


// Update a job posting (Admin only)
router.put('/:id', authMiddleware, roleMiddleware("employer"), async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: 'Job not found',
            });
        }

        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'You are not authorized to update this job',
            });
        }

        const updatedJob = await Job.findByIdAndUpdate
        (req.params.id, req.body, {
            new: true,
             }
        );

        res.status(200).json({
            message: 'Job updated successfully',
            job: updatedJob,
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update job',
            error: error.message,
        });
    }
});


// Delete a job posting (Admin only)
router.delete('/:id', authMiddleware, roleMiddleware("employer"), async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: 'Job not found',
            });
        }

        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'You are not authorized to delete this job',
            });
        }

        await job.deleteOne();

        res.status(200).json({
            message: 'Job deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete job',    
            error: error.message,
        });
    }
});


// Pagination for job listings
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 2;
        const skip = (page - 1) * limit;

        //Search keyword
        const keyword = req.query.keyword ? {
            title: { $regex: req.query.keyword, $options: 'i' },
        } : {};

        // Search by location
        if (req.query.location) {
            keyword.location = { $regex: req.query.location, $options: 'i' };
        }


        const jobs = await Job.find(keyword)
        .skip(skip)
        .limit(limit);

        res.status(200).json({
            page,
            limit,
            jobs,
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch jobs',
            error: error.message,
        });
    }
});


export default router;