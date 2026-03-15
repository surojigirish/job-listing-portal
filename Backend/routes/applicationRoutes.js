import express from 'express';
import Application from '../models/application.js';

const router = express.Router();

// Apply for a job

router.post('/', async (req, res) => {
    try {
        const { jobId, applicantId } = req.body;

        const newApplication = new Application({
            job: jobId,
            applicant: applicantId,
        });

        const savedApplication = await newApplication.save();

        res.status(201).json({
            message: 'Application submitted successfully',
            application: savedApplication,

        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to submit application',
            error: error.message,
        });
    }
});


// Get applications by applicant

router.get('/applicant/:applicantId', async (req, res) => {
    try {
        const applications = await Application.find({
            applicant: req.params.applicantId
        }).populate('job', 'title company');

        res.status(200).json({
            message: 'Applications retrieved successfully',
            applications,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve applications',
            error: error.message,
        });
    }
});

// Get applications by job

router.get('/job/:jobId', async (req, res) => {
    try {
        const applications = await Application.find({
            job: req.params.jobId
        }).populate('applicant', 'name email');

        res.status(200).json({
            message: 'Applications retrieved successfully',
            applications,
        });
    }
    catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve applications',
            error: error.message,
        });
    }
});

export default router;
            