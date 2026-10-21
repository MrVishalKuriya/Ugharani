import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { customerRouter } from './routes/customers';
import { duesRouter } from './routes/dues';
import { paymentsRouter } from './routes/payments';
import { upiRouter } from './routes/upi';
import { reminderRouter } from './routes/reminders';
import { authRouter } from './routes/auth';
import { invoiceRouter } from './routes/invoices';
import { cache } from './config/redis';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Health Check
app.get('/api/health', async (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    app: 'Ugharani (ઉઘરાણી) Backend API',
    version: '1.0.0',
    redisConnected: cache.isConnected,
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/customers', customerRouter);
app.use('/api/dues', duesRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/invoices', invoiceRouter);
app.use('/api/upi', upiRouter);
app.use('/api/reminders', reminderRouter);
app.use('/api/auth', authRouter);

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 [Ugharani Backend] Server running on http://localhost:${PORT}`);
  console.log(`📡 [Health] http://localhost:${PORT}/api/health`);
  console.log(`⚡ [Redis Cache] Status: ${cache.isConnected ? 'Connected to Redis' : 'High-speed In-Memory Cache Active'}`);
});
