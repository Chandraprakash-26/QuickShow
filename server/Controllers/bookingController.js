import { inngest } from "../inngest/index.js";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import stripe from 'stripe';
import { ensureUserInDB } from "../configs/userHelper.js";
import { getAuthenticatedUserId } from "../middleware/auth.js";

// Function to check availability of selected seats for a movie
export const checkSeatsAvailability = async (showId, selectedSeats) => {
  try {
    const showData = await Show.findById(showId);
    if (!showData) return false;

    const occupiedSeats = showData.occupiedSeats || {};
    const isAnySeatTaken = selectedSeats.some(seat => occupiedSeats[seat]);

    return !isAnySeatTaken;
  } catch (error) {
    console.error("Error checking seats:", error.message);
    return false;
  }
};

export const createBooking = async (req, res) => {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return res.json({ success: false, message: "Please log in to book tickets." });
    }

    const { showId, selectedSeats } = req.body;
    const origin = req.headers.origin || req.headers.referer?.replace(/\/$/, '') || 'http://localhost:5173';

    if (!selectedSeats || !Array.isArray(selectedSeats) || selectedSeats.length === 0) {
      return res.json({ success: false, message: "Please select at least one seat." });
    }

    // Validate seat ID format (A1..J8 / legacy A1..N7)
    const validSeatRegex = /^[A-N][1-9]$/;
    const allValidSeats = selectedSeats.every(s => typeof s === 'string' && validSeatRegex.test(s));
    if (!allValidSeats) {
      return res.json({ success: false, message: "Invalid seat selection detected." });
    }

    const isAvailable = await checkSeatsAvailability(showId, selectedSeats);
    if (!isAvailable) {
      return res.json({ success: false, message: "Selected seats are no longer available." });
    }

    // Ensure user document exists in MongoDB
    await ensureUserInDB(userId);

    // Get the show details with theatre
    const showData = await Show.findById(showId).populate('movie').populate('theatre');
    if (!showData) {
      return res.json({ success: false, message: "Show not found." });
    }

    // Create a new booking
    const booking = await Booking.create({
      user: userId,
      show: showId,
      amount: showData.showPrice * selectedSeats.length,
      bookedSeats: selectedSeats
    });

    if (!showData.occupiedSeats) showData.occupiedSeats = {};
    selectedSeats.forEach((seat) => {
      showData.occupiedSeats[seat] = userId;
    });

    showData.markModified('occupiedSeats');
    await showData.save();

    // Stripe payment session
    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);

    const theatreLabel = showData.theatre?.name ? ` @ ${showData.theatre.name} (${showData.screen || 'Screen 1'})` : '';
    const line_items = [{
      price_data: {
        currency: 'usd',
        product_data: {
          name: `${showData.movie?.title || "Movie Ticket"}${theatreLabel}`
        },
        unit_amount: Math.round(booking.amount * 100)
      },
      quantity: 1
    }];

    const session = await stripeInstance.checkout.sessions.create({
      success_url: `${origin}/loading/my-bookings?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/my-bookings`,
      line_items: line_items,
      mode: 'payment',
      metadata: {
        bookingId: booking._id.toString()
      },
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // Expires in 30 minutes
    });

    booking.paymentLink = session.url;
    await booking.save();

    // Trigger Inngest Scheduler Function to check payment status after 10 minutes (safe trigger)
    try {
      await inngest.send({
        name: "app/checkpayment",
        data: {
          bookingId: booking._id.toString()
        }
      });
    } catch (inngestErr) {
      console.warn("Inngest send skipped/notice:", inngestErr.message);
    }

    res.json({ success: true, url: session.url });
  } catch (err) {
    console.error("Booking creation error:", err.message);
    res.json({ success: false, message: err.message });
  }
};

export const getOccupiedSeats = async (req, res) => {
  try {
    const { showId } = req.params;
    const showData = await Show.findById(showId);
    if (!showData) {
      return res.json({ success: true, occupiedSeats: [] });
    }

    const occupiedSeats = Object.keys(showData.occupiedSeats || {});

    res.json({ success: true, occupiedSeats });
  } catch (error) {
    console.error("Error fetching occupied seats:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to verify payment when returning from Stripe checkout
export const verifyPayment = async (req, res) => {
  try {
    const sessionId = req.query.session_id || req.body.session_id;
    if (!sessionId) {
      return res.json({ success: false, message: "Session ID required" });
    }

    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripeInstance.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid') {
      const bookingId = session.metadata?.bookingId;
      if (bookingId) {
        await Booking.findByIdAndUpdate(bookingId, {
          isPaid: true,
          paymentLink: ""
        });
        return res.json({ success: true, isPaid: true, message: "Payment confirmed successfully" });
      }
    }

    res.json({ success: true, isPaid: session.payment_status === 'paid' });
  } catch (error) {
    console.error("Payment verification error:", error.message);
    res.json({ success: false, message: error.message });
  }
};
