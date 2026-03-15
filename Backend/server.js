import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import errorHandler from './middleware/errorMiddleware.js';
import profileRoutes from './routes/profileRoutes.js';

dotenv.config();

const app = express();
const port = 3000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB')
  })

  .catch((error) => {
    console.error('Error connecting to MongoDB:', error);
  });

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

app.use(express.json());

app.use('/api/auth', authRoutes);

app.use('/api/jobs', jobRoutes);

app.use('/api/applications', applicationRoutes);

app.use('/api/profile', profileRoutes);

app.get('/', (req,res) => {
    res.send(`App is running on server ${port}`);
});

app.use(errorHandler);