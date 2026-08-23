import express from 'express';
import { createBooking, getOccupiedSeats, verifyPayment } from '../Controllers/bookingController.js';

const bookingRouter = express.Router();

bookingRouter.post('/create', createBooking);
bookingRouter.get('/seats/:showId', getOccupiedSeats);
bookingRouter.get('/verify', verifyPayment);
bookingRouter.post('/verify', verifyPayment);

export default bookingRouter;
