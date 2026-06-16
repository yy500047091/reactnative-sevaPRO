import { Router, Request, Response } from 'express';
import { Worker } from '../models/Worker';
import { Booking } from '../models/Booking';
import { User } from '../models/User';
import { SupportTicket } from '../models/SupportTicket';
import { authenticateJWT, AuthRequest, generateTokens } from '../middleware/auth';

const router = Router();

// 1. Admin Login: POST /admin/login (Simulated credentials for monorepo development)
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  // Simulated superadmin credentials
  if (email === 'admin@serveease.in' && password === 'admin123') {
    const tokens = generateTokens({
      id: 'admin_super_99',
      phone: '+919999999999',
      role: 'admin',
    });
    return res.status(200).json({
      success: true,
      message: 'Admin authenticated successfully.',
      ...tokens,
      user: {
        id: 'admin_super_99',
        name: 'Super Admin',
        email: 'admin@serveease.in',
        role: 'SUPER_ADMIN',
      },
    });
  }

  return res.status(401).json({ error: 'Incorrect email or password. Try admin@serveease.in / admin123' });
});

// 2. Admin Dashboard Metrics: GET /admin/dashboard-metrics (Admin only)
router.get('/dashboard-metrics', authenticateJWT(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const totalBookingsToday = await Booking.countDocuments({
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    });

    const activeJobsCount = await Booking.countDocuments({
      status: { $in: ['worker_assigned', 'en_route', 'arrived', 'in_progress'] },
    });

    const onlineWorkersCount = await Worker.countDocuments({ isOnline: true });
    const pendingApprovalsCount = await Worker.countDocuments({ status: 'pending' });
    const openComplaintsCount = await SupportTicket.countDocuments({ status: 'open' });

    // Financial revenue summation
    const bookingsPaid = await Booking.find({ 'payment.status': 'paid' });
    const revenueToday = bookingsPaid.reduce((sum, b) => sum + b.pricing.total, 0);

    return res.status(200).json({
      success: true,
      metrics: {
        totalBookingsToday,
        activeJobsCount,
        onlineWorkersCount,
        pendingApprovalsCount,
        openComplaintsCount,
        revenueToday,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve metrics.', details: err.message });
  }
});

// 3. Get Pending Worker Approvals: GET /admin/workers/approvals (Admin only)
router.get('/workers/approvals', authenticateJWT(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const pendingWorkers = await Worker.find({ status: 'pending' });
    return res.status(200).json({ success: true, workers: pendingWorkers });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve pending approvals.', details: err.message });
  }
});

// 4. Approve Worker Document & Status: POST /admin/workers/:id/approve (Admin only)
router.post('/workers/:id/approve', authenticateJWT(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) return res.status(404).json({ error: 'Worker not found.' });

    // Mark documents verified
    if (worker.documents) {
      if (worker.documents.aadhaarFront) worker.documents.aadhaarFront.status = 'verified';
      if (worker.documents.aadhaarBack) worker.documents.aadhaarBack.status = 'verified';
      if (worker.documents.pan) worker.documents.pan.status = 'verified';
      if (worker.documents.selfie) worker.documents.selfie.status = 'verified';
      if (worker.documents.policeCertificate) worker.documents.policeCertificate.status = 'verified';
      if (worker.documents.bankProof) worker.documents.bankProof.status = 'verified';
    }

    worker.status = 'approved';
    await worker.save();

    return res.status(200).json({
      success: true,
      message: 'Worker verification documents verified and status approved.',
      worker,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Approve worker failed.', details: err.message });
  }
});

// 5. Reject Worker Status: POST /admin/workers/:id/reject (Admin only)
router.post('/workers/:id/reject', authenticateJWT(['admin']), async (req: AuthRequest, res: Response) => {
  const { reason } = req.body;
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) return res.status(404).json({ error: 'Worker not found.' });

    worker.status = 'rejected';
    worker.rejectionReason = reason || 'Verification documents were blurry or invalid.';
    await worker.save();

    return res.status(200).json({
      success: true,
      message: `Worker application rejected. Reason: ${worker.rejectionReason}`,
      worker,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Reject worker failed.', details: err.message });
  }
});

// 6. Fetch All Workers List: GET /admin/workers (Admin only)
router.get('/workers', authenticateJWT(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const workers = await Worker.find({});
    return res.status(200).json({ success: true, workers });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve worker records.', details: err.message });
  }
});

// 7. Reassign Booking Worker: POST /admin/bookings/:id/reassign (Admin only)
router.post('/bookings/:id/reassign', authenticateJWT(['admin']), async (req: AuthRequest, res: Response) => {
  const { workerId } = req.body;
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    const worker = await Worker.findById(workerId);
    if (!worker) return res.status(404).json({ error: 'Target worker not found.' });

    booking.workerId = worker._id;
    booking.status = 'worker_assigned';
    booking.statusTimeline.push({
      status: 'worker_assigned',
      note: `Reassigned to professional: ${worker.name} by administrator.`,
      updatedBy: 'admin',
    });
    await booking.save();

    return res.status(200).json({ success: true, booking });
  } catch (err: any) {
    return res.status(500).json({ error: 'Reassignment process failed.', details: err.message });
  }
});

// 8. Fetch Support Tickets List: GET /admin/tickets (Admin only)
router.get('/tickets', authenticateJWT(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const tickets = await SupportTicket.find({}).populate('customerId', 'name phone email avatar');
    return res.status(200).json({ success: true, tickets });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve support tickets.', details: err.message });
  }
});

export default router;
