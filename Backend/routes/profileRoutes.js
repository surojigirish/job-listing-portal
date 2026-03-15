import express from 'express';
import user from '../models/user.js';

const router = express.Router();

// Get user profile

router.get('/:userId', async (req, res) => {
    try {
        const userProfile = await user.findById(req.params.userId).select('-password');

        if (!userProfile) {
            return res.status(404).json({
                message: 'User not found',
            });
        }
        res.status(200).json({
            message: 'User profile retrieved successfully',
            user: userProfile,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve user profile',
            error: error.message,
        });

    }
});


// Update user profile

router.put('/:userId', async (req, res) => {
    try {
        const { name, email } = req.body;
        const updatedProfile = await user.findByIdAndUpdate(
            req.params.userId,
            { name, email },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            message: 'User profile updated successfully',
            user: updatedProfile,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update user profile',
            error: error.message,
        });
    }
});

export default router;
