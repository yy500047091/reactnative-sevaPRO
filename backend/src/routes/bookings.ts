import { Router, Response } from 'express';
import { Booking } from '../models/Booking';
import { User } from '../models/User';
import { Worker } from '../models/Worker';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { createRazorpayOrder, verifyPaymentSignature, transferPayoutToWorker } from '../services/razorpay';
import { emitToRoom } from '../services/socket';

const router = Router();

// Helper to generate human readable booking ID
const generateHumanBookingId = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `SRV-${year}-${random}`;
};

// 1. Create Booking: POST /bookings (Customer only)
router.post('/', authenticateJWT(['customer']), async (req: AuthRequest, res: Response) => {
  const { serviceId, subServiceId, addOns, scheduledAt, address, couponCode } = req.body;
  const customerId = req.user?.id;

  if (!serviceId || !subServiceId || !scheduledAt || !address) {
    return res.status(400).json({ error: 'Missing required booking parameters.' });
  }

  try {
    // 1. Core Pricing Calculation (in a real app, fetch from a DB Service catalog)
    // For demonstration, use standard base prices:
    const basePrices: Record<string, number> = {
      plumbing: 350,
      electrical: 299,
      cleaning: 599,
      car_wash: 450,
      salon: 250,
      ac_repair: 690,
    };

    const basePrice = basePrices[serviceId] || 300;
    let addOnsTotal = 0;
    if (addOns && Array.isArray(addOns)) {
      addOnsTotal = addOns.reduce((sum, item) => sum + (item.price || 0), 0);
    }

    // Discounts
    let couponDiscount = 0;
    if (couponCode === 'WELCOME100') {
      couponDiscount = 100;
    }

    const subTotal = basePrice + addOnsTotal - couponDiscount;
    const platformFee = 49;
    const gst = Math.round(subTotal * 0.18); // 18% GST
    const total = Math.max(0, subTotal + platformFee + gst);

    // 2. Setup security OTP for arrival (4 digit)
    const arrivalOtpCode = Math.floor(1000 + Math.random() * 9000).toString();

    // 3. Create database entry
    const booking = new Booking({
      bookingId: generateHumanBookingId(),
      customerId,
      serviceId,
      subServiceId,
      addOns: addOns || [],
      scheduledAt: new Date(scheduledAt),
      address,
      pricing: {
        basePrice,
        addOnsTotal,
        couponDiscount,
        platformFee,
        gst,
        total,
      },
      couponCode,
      arrivalOtp: { otp: arrivalOtpCode },
      statusTimeline: [
        {
          status: 'pending',
          note: 'Booking requested by customer',
          updatedBy: 'customer',
        },
      ],
      payout: {
        amount: Math.round(total * 0.8), // 80% to worker, 20% platform commission
        status: 'pending',
      },
    });

    await booking.save();

    // 4. Trigger Razorpay order creation
    const paymentOrder = await createRazorpayOrder(booking.bookingId, total);
    booking.payment.razorpayOrderId = paymentOrder.orderId;
    await booking.save();

    return res.status(201).json({
      success: true,
      booking,
      paymentParams: {
        orderId: paymentOrder.orderId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        keyId: paymentOrder.keyId,
        prefill: {
          phone: req.user?.phone,
        },
      },
    });
  } catch (err: any) {
    console.error('Create booking error:', err);
    return res.status(500).json({ error: 'Failed to create booking.', details: err.message });
  }
});

// 2. Fetch Customer Bookings: GET /bookings/customer (Customer only)
router.get('/customer', authenticateJWT(['customer']), async (req: AuthRequest, res: Response) => {
  try {
    const bookings = await Booking.find({ customerId: req.user?.id })
      .sort({ createdAt: -1 })
      .populate('workerId', 'name phone rating avatar');
    return res.status(200).json({ success: true, bookings });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch bookings.', details: err.message });
  }
});

// 3. Fetch Booking Details: GET /bookings/:id (Customer, Worker, or Admin)
router.get('/:id', authenticateJWT(['customer', 'worker', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customerId', 'name phone email avatar')
      .populate('workerId', 'name phone rating avatar stats location');
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    return res.status(200).json({ success: true, booking });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve booking.', details: err.message });
  }
});

// 4. Verify Razorpay Payment Signature: POST /bookings/payment-verify (Customer only)
router.post('/payment-verify', authenticateJWT(['customer']), async (req: AuthRequest, res: Response) => {
  const { bookingId, razorpayPaymentId, razorpaySignature, razorpayOrderId } = req.body;

  if (!bookingId || !razorpayPaymentId || !razorpaySignature || !razorpayOrderId) {
    return res.status(400).json({ error: 'Payment signature parameters are required.' });
  }

  try {
    const booking = await Booking.findOne({ bookingId });
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    const isValid = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      booking.payment.status = 'failed';
      await booking.save();
      return res.status(400).json({ error: 'Invalid signature. Payment authentication failed.' });
    }

    // Payment validated
    booking.payment.razorpayPaymentId = razorpayPaymentId;
    booking.payment.razorpaySignature = razorpaySignature;
    booking.payment.status = 'paid';
    booking.payment.paidAt = new Date();
    booking.status = 'confirmed';
    booking.statusTimeline.push({
      status: 'confirmed',
      note: 'Payment successfully captured via Razorpay.',
      updatedBy: 'system',
    });

    await booking.save();

    // Now matching/dispatch process begins. Find online workers nearby.
    // In simulation mode: instantly assign the closest available worker.
    const worker = await Worker.findOne({ status: 'approved', isOnline: true });
    if (worker) {
      booking.workerId = worker._id;
      booking.status = 'worker_assigned';
      booking.statusTimeline.push({
        status: 'worker_assigned',
        note: `Assigned verified professional: ${worker.name}`,
        updatedBy: 'system',
      });
      await booking.save();

      // Notify customer and worker rooms
      emitToRoom(`booking:${booking._id}`, 'statusChange', { status: 'worker_assigned', worker });
    }

    return res.status(200).json({ success: true, booking });
  } catch (err: any) {
    console.error('Verify signature error:', err);
    return res.status(500).json({ error: 'Internal system error.', details: err.message });
  }
});

// 5. Worker Arrival Verification OTP: POST /bookings/:id/verify-arrival (Worker only)
router.post('/:id/verify-arrival', authenticateJWT(['worker']), async (req: AuthRequest, res: Response) => {
  const { otp } = req.body;
  const bookingId = req.params.id;

  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    if (booking.arrivalOtp.otp !== otp) {
      return res.status(400).json({ error: 'Incorrect OTP. Verification failed.' });
    }

    booking.status = 'arrived';
    booking.arrivalOtp.verifiedAt = new Date();
    booking.statusTimeline.push({
      status: 'arrived',
      note: 'Worker arrived. Verification OTP matches.',
      updatedBy: 'worker',
    });
    await booking.save();

    emitToRoom(`booking:${booking._id}`, 'statusChange', { status: 'arrived' });
    return res.status(200).json({ success: true, booking });
  } catch (err: any) {
    return res.status(500).json({ error: 'Verification failed.', details: err.message });
  }
});

// 6. Start Work: POST /bookings/:id/start-work (Worker only)
router.post('/:id/start-work', authenticateJWT(['worker']), async (req: AuthRequest, res: Response) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    booking.status = 'in_progress';
    booking.statusTimeline.push({
      status: 'in_progress',
      note: 'Work has started.',
      updatedBy: 'worker',
    });
    await booking.save();

    emitToRoom(`booking:${booking._id}`, 'statusChange', { status: 'in_progress' });
    return res.status(200).json({ success: true, booking });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to start work.', details: err.message });
  }
});

// 7. Complete Service & Pay: POST /bookings/:id/complete (Worker only)
router.post('/:id/complete', authenticateJWT(['worker']), async (req: AuthRequest, res: Response) => {
  const { completionPhoto } = req.body; // URL from upload or simulated path

  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    booking.status = 'completed';
    booking.completionPhoto = completionPhoto || 'https://res.cloudinary.com/serveease/image/upload/v1_completed_proof.png';
    booking.statusTimeline.push({
      status: 'completed',
      note: 'Job marked completed. Payout processing.',
      updatedBy: 'worker',
    });

    // Process Worker Payout using Razorpay Route
    const worker = await Worker.findById(booking.workerId);
    if (worker && worker.razorpayLinkedAccountId) {
      try {
        const transfer = await transferPayoutToWorker(worker.razorpayLinkedAccountId, booking.payout.amount);
        booking.payout.status = 'processed';
        booking.payout.razorpayPayoutId = transfer.transferId;
        booking.payout.processedAt = new Date();

        // Update Worker earnings
        worker.earnings.total += booking.payout.amount;
        worker.stats.totalJobs += 1;
        await worker.save();
      } catch (payErr: any) {
        console.error('Worker Razorpay payout transfer failed:', payErr);
        booking.payout.status = 'failed';
      }
    } else {
      // Offline/Cash payout simulation
      booking.payout.status = 'processed';
      booking.payout.processedAt = new Date();
      if (worker) {
        worker.earnings.total += booking.payout.amount;
        worker.stats.totalJobs += 1;
        await worker.save();
      }
    }

    await booking.save();
    emitToRoom(`booking:${booking._id}`, 'statusChange', { status: 'completed', booking });
    return res.status(200).json({ success: true, booking });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to complete job.', details: err.message });
  }
});

export default router;
