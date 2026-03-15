import express from 'express';
import User from '../models/user.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/protected', authMiddleware, (req, res) => {
    res.status(200).json({
        message: 'This is a protected route',
        user: req.user
    });
});

//Register Route
router.post('/register', async (req, res) => {
    try{
        const { name, email, password, role } = req.body;

        //Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        //Create a new user
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role
        });

        //save to database
        await newUser.save();

        res.status(201).json({
            message: 'User registered successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error registering user',
            error: error.message
        });
    }
});


// Login Route
router.post('/login', async (req, res) => {
    try{
        const {email, password} = req.body;

        //Find user by email
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        //Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({
                message: 'Invalid password'
            }); 
        }

        

        // if correct
        // const token = jwt.sign(
        //     {
        //         id: user._id,
        //         email: user.email

        //     },
        //     process.env.JWT_SECRET,
        //     { expiresIn: '1h' }
        // );

       const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

console.log("User role:", user.role);
        
        res.status(200).json({
            message: 'Login successful',
            token
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error logging in',
            error: error.message
        });
    }
});

export default router;