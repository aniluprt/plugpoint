import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Main API routes
app.use('/api', routes);

// Global Error Handler
app.use(errorHandler);

export default app;