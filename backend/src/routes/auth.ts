import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { Worker } from '../models/Worker';
import { generateTokens } from '../middleware/auth';
import jwt from 'jsonwebtoken';
import twilio from 'twilio';

const router = Router();
const SIMULATION_MODE = process.env.SIMULATION_MODE === 'true';

// In-memory store for verification OTPs (falls back if Redis is offline)
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

// Twilio Setup
let twilioClient: any = null;
if (!SIMULATION_MODE) {
  try {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID || '',
      process.env.TWILIO_AUTH_TOKEN || ''
    );
  } catch (err) {
    console.error('Failed to initialize Twilio. Falling back to OTP simulation.', err);
  }
}

// Helper to generate random 6 digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// 1. Send OTP: POST /auth/send-otp
router.post('/send-otp', async (req: Request, res: Response) => {
  const { phone, role } = req.body; // role: 'customer' | 'worker'

  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required.' });
  }

  const otp = generateOTP();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes expiry
  otpStore.set(phone, { otp, expiresAt });

  console.log(`[SMS Gateway] OTP generated for ${phone}: ${otp}`);

  if (SIMULATION_MODE || !twilioClient) {
    // Log prominently for local developers
    console.log('\n=================================================');
    console.log(`🔑 SIMULATION MODE OTP: ${otp} (Expires in 10m)`);
    console.log('=================================================\n');
    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully (Simulated). Check backend logs for the code.',
      simulated: true,
    });
  }

  try {
    await twilioClient.messages.create({
      body: `Your ServeEase verification code is ${otp}. Valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER || '',
      to: phone,
    });

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully via Twilio.',
      simulated: false,
    });
  } catch (err: any) {
    console.error('Twilio SMS send error:', err);
    return res.status(500).json({
      error: 'Failed to send SMS. Switching backend to SIMULATION_MODE is recommended.',
      details: err.message,
    });
  }
});

// 2. Verify OTP: POST /auth/verify-otp
router.post('/verify-otp', async (req: Request, res: Response) => {
  const { phone, otp, role } = req.body; // role: 'customer' | 'worker'

  if (!phone || !otp || !role) {
    return res.status(400).json({ error: 'Phone, OTP, and Role parameters are required.' });
  }

  const record = otpStore.get(phone);
  if (!record) {
    return res.status(400).json({ error: 'No OTP requested for this phone number.' });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(phone);
    return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ error: 'Incorrect verification code. Please try again.' });
  }

  // OTP verified successfully, clear from cache
  otpStore.delete(phone);

  let userId: string;
  let userDetails: any = null;
  let isNewUser = false;

  if (role === 'customer') {
    let customer = await User.findOne({ phone });
    if (!customer) {
      isNewUser = true;
      // Register new customer shell
      const refCode = `SE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      customer = new User({
        phone,
        referralCode: refCode,
        wallet: { balance: 0, transactions: [] },
      });
      await customer.save();
    }
    userId = customer._id.toString();
    userDetails = customer;
  } else {
    // Worker login
    let worker = await Worker.findOne({ phone });
    if (!worker) {
      isNewUser = true;
      // We don't create worker record here because they need multi-step onboarding.
      // We return temporary access indicating registration steps are required.
      return res.status(200).json({
        success: true,
        isNewUser: true,
        message: 'OTP verified. Proceed to Worker Registration.',
        tempToken: jwt.sign({ phone, role: 'worker' }, process.env.JWT_ACCESS_SECRET || 'serveease_access_secret_key_12345', { expiresIn: '1h' }),
      });
    }
    userId = worker._id.toString();
    userDetails = worker;
  }

  // Generate real access and refresh tokens
  const tokens = generateTokens({ id: userId, phone, role });

  return res.status(200).json({
    success: true,
    isNewUser,
    ...tokens,
    user: userDetails,
  });
});

// 3. Google Sign-In verification: POST /auth/google
router.post('/google', async (req: Request, res: Response) => {
  const { idToken, email, name, avatar, phone } = req.body;

  if (!idToken || !email) {
    return res.status(400).json({ error: 'ID Token and Email are required.' });
  }

  // Google OAuth verification logic placeholder
  // In production, use google-auth-library to verify idToken.
  // In simulation, we trust the supplied parameters.
  
  let customer = await User.findOne({ email });
  let isNewUser = false;

  if (!customer) {
    // Check if phone matches instead
    if (phone) {
      customer = await User.findOne({ phone });
    }

    if (!customer) {
      isNewUser = true;
      const refCode = `SE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      customer = new User({
        email,
        name: name || 'Google User',
        avatar,
        phone: phone || `+9100000${Math.floor(10000 + Math.random() * 90000)}`,
        referralCode: refCode,
        wallet: { balance: 0, transactions: [] },
      });
      await customer.save();
    }
  }

  const tokens = generateTokens({
    id: customer._id.toString(),
    phone: customer.phone,
    role: 'customer',
  });

  return res.status(200).json({
    success: true,
    isNewUser,
    ...tokens,
    user: customer,
  });
});

// 4. Refresh Tokens rotation: POST /auth/refresh
router.post('/refresh', (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token is missing.' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'serveease_refresh_secret_key_54321') as {
      id: string;
      phone: string;
      role: 'customer' | 'worker' | 'admin';
    };

    const tokens = generateTokens({
      id: decoded.id,
      phone: decoded.phone,
      role: decoded.role,
    });

    return res.status(200).json({
      success: true,
      ...tokens,
    });
  } catch (err) {
    return res.status(403).json({ error: 'Refresh token expired or invalid.' });
  }
});

export default router;
