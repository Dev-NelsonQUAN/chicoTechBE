import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import projectRoutes from './routes/projectRoutes';
import authRoutes from './routes/authRoutes';
import { apiLimiter } from './middleware/rateLimiter';

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/', apiLimiter);

app.use('/api/projects', projectRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT;

if (!PORT) {
  throw new Error('PORT is not defined in environment variables');
}

app.listen(PORT, () => console.log('Server running'));