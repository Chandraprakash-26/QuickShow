import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './configs/db.js';
import { clerkMiddleware } from '@clerk/express';
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js";
import showRouter from './routes/showRoutes.js';
import bookingRouter from './routes/bookingRoutes.js';
import adminRouter from './routes/adminRoutes.js';
import userRouter from './routes/userRoutes.js';
import theatreRouter from './routes/theatreRoutes.js';
import { stripeWebhooks } from './Controllers/stripeWebhooks.js';

const app = express();
const port = process.env.PORT || 3000;

await connectDB();

// Stripe Webhooks Route (Must be raw body before express.json())
app.use('/api/stripe', express.raw({ type: 'application/json' }), stripeWebhooks);

// Middleware
app.use(express.json());
app.use(cors());
app.use(clerkMiddleware());

// API Routes
app.get('/', (req, res) => res.json({ status: 'ok', message: 'QuickShow Server is Live!' }));
app.use('/api/inngest', serve({ client: inngest, functions }));
app.use('/api/show', showRouter);
app.use('/api/booking', bookingRouter);
app.use('/api/admin', adminRouter);
app.use('/api/user', userRouter);
app.use('/api/theatre', theatreRouter);

app.listen(port, () => console.log(`Server listening at http://localhost:${port}`));
