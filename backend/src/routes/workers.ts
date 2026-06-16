import { Router, Response } from 'express';
import { Worker } from '../models/Worker';
import { Booking } from '../models/Booking';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import jwt from 'jsonwebtoken';

const router = Router();

// 1. Worker Full Multi-step Registration: POST /workers/register
router.post('/register', async (req, res) => {
  const {
    phone,
    email,
    name,
    services,
    coordinates, // [lng, lat]
    serviceRadius,
    bankDetails,
    documents, // Document URLs from Picker/Camera
  } = req.body;

  if (!phone || !email || !name || !services || !coordinates || !bankDetails) {
    return res.status(400).json({ error: 'Missing registration details. All multi-step fields are required.' });
  }

  try {
    // Check if worker already exists
    const existing = await Worker.findOne({ $or: [{ phone }, { email }] });
    if (existing) {
      return res.status(400).json({ error: 'Worker with this phone number or email already exists.' });
    }

    const worker = new Worker({
      phone,
      email,
      name,
      services,
      location: {
        type: 'Point',
        coordinates,
      },
      serviceRadius: serviceRadius || 10,
      bankDetails,
      documents: {
        selfie: { url: documents?.selfie || 'https://res.cloudinary.com/serveease/image/upload/v1_selfie.png', status: 'pending', uploadedAt: new Date() },
        aadhaarFront: { url: documents?.aadhaarFront || 'https://res.cloudinary.com/serveease/image/upload/v1_aadhaar_f.png', status: 'pending', uploadedAt: new Date() },
        aadhaarBack: { url: documents?.aadhaarBack || 'https://res.cloudinary.com/serveease/image/upload/v1_aadhaar_b.png', status: 'pending', uploadedAt: new Date() },
        pan: { url: documents?.pan || 'https://res.cloudinary.com/serveease/image/upload/v1_pan.png', status: 'pending', uploadedAt: new Date() },
        policeCertificate: { url: documents?.policeCertificate || 'https://res.cloudinary.com/serveease/image/upload/v1_police.png', status: 'pending', uploadedAt: new Date() },
        bankProof: { url: documents?.bankProof || 'https://res.cloudinary.com/serveease/image/upload/v1_cheque.png', status: 'pending', uploadedAt: new Date() },
      },
      status: 'pending', // Starts pending admin review
      razorpayLinkedAccountId: `acc_sim_${Date.now()}`, // Simulated linked payout account
    });

    await worker.save();

    return res.status(201).json({
      success: true,
      message: 'Worker application submitted successfully. Pending admin verification.',
      worker,
    });
  } catch (err: any) {
    console.error('Worker register error:', err);
    return res.status(500).json({ error: 'Worker registration failed.', details: err.message });
  }
});

// 2. Toggle Online/Offline State: POST /workers/toggle-online (Worker only)
router.post('/toggle-online', authenticateJWT(['worker']), async (req: AuthRequest, res: Response) => {
  const workerId = req.user?.id;

  try {
    const worker = await Worker.findById(workerId);
    if (!worker) return res.status(404).json({ error: 'Worker profile not found.' });

    if (worker.status !== 'approved') {
      return res.status(403).json({ error: 'Worker account is not approved yet. Cannot go online.' });
    }

    worker.isOnline = !worker.isOnline;
    await worker.save();

    return res.status(200).json({ success: true, isOnline: worker.isOnline });
  } catch (err: any) {
    return res.status(500).json({ error: 'Toggle online status failed.', details: err.message });
  }
});

// 3. Worker Dashboard Stats: GET /workers/dashboard (Worker only)
router.get('/dashboard', authenticateJWT(['worker']), async (req: AuthRequest, res: Response) => {
  const workerId = req.user?.id;

  try {
    const worker = await Worker.findById(workerId);
    if (!worker) return res.status(404).json({ error: 'Worker not found.' });

    // Fetch jobs breakdown
    const activeJobs = await Booking.find({ workerId, status: { $in: ['worker_assigned', 'en_route', 'arrived', 'in_progress'] } })
      .populate('customerId', 'name phone avatar');

    const completedJobsCount = await Booking.countDocuments({ workerId, status: 'completed' });
    const earningsSum = worker.earnings;

    return res.status(200).json({
      success: true,
      stats: {
        isOnline: worker.isOnline,
        status: worker.status,
        name: worker.name,
        avatar: worker.avatar,
        rating: worker.rating.average,
        jobsCompleted: completedJobsCount,
        earnings: earningsSum,
      },
      activeJobs,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve dashboard statistics.', details: err.message });
  }
});

// 4. Fetch Job Request History: GET /workers/jobs (Worker only)
router.get('/jobs', authenticateJWT(['worker']), async (req: AuthRequest, res: Response) => {
  const workerId = req.user?.id;

  try {
    const jobs = await Booking.find({ workerId })
      .sort({ createdAt: -1 })
      .populate('customerId', 'name phone avatar');
    return res.status(200).json({ success: true, jobs });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch jobs history.', details: err.message });
  }
});

export default router;
