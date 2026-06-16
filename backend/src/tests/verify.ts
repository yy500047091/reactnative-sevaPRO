import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User';
import { Worker } from '../models/Worker';
import { Booking } from '../models/Booking';

dotenv.config();

const testVerification = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/serveease';
  console.log(`Connecting to MongoDB at: ${uri}`);

  try {
    await mongoose.connect(uri);
    console.log('✓ Successfully connected to MongoDB database.');

    // 1. Clean previous tests
    await User.deleteMany({ phone: '+919999911111' });
    await Worker.deleteMany({ phone: '+919123456789' });
    await Booking.deleteMany({ serviceId: 'plumbing_test' });

    // 2. Verify User model schema
    const refCode = `SE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const testUser = new User({
      phone: '+919999911111',
      name: 'Verification User',
      email: 'verify@serveease.in',
      referralCode: refCode,
      wallet: {
        balance: 500,
        transactions: [{ type: 'credit', amount: 500, description: 'Signup bonus' }],
      },
    });
    await testUser.save();
    console.log('✓ User model validation success. User created:', testUser.phone);

    // 3. Verify Worker model schema
    const testWorker = new Worker({
      phone: '+919123456789',
      email: 'worker@serveease.in',
      name: 'Verified Plumber',
      services: [{ categoryId: 'plumbing', experienceYears: 5, subServices: ['leak_repair'] }],
      location: { type: 'Point', coordinates: [77.2090, 28.6139] },
      bankDetails: {
        accountNumber: '1234567890',
        ifsc: 'SBIN0001234',
        bankName: 'State Bank of India',
        accountHolderName: 'Verified Plumber',
      },
      status: 'approved',
      isOnline: true,
    });
    await testWorker.save();
    console.log('✓ Worker model validation success. Worker created:', testWorker.phone);

    // 4. Verify Booking model pricing calculations
    const basePrice = 350;
    const addOnsTotal = 0;
    const couponDiscount = 100;
    const subTotal = basePrice + addOnsTotal - couponDiscount;
    const platformFee = 49;
    const gst = Math.round(subTotal * 0.18);
    const total = subTotal + platformFee + gst;

    const testBooking = new Booking({
      bookingId: 'SRV-2026-TEST1',
      customerId: testUser._id,
      workerId: testWorker._id,
      serviceId: 'plumbing_test',
      subServiceId: 'leak_repair',
      scheduledAt: new Date(),
      address: {
        line1: 'Flat 405, Sector 62',
        city: 'Noida',
        state: 'UP',
        pincode: '201301',
        lat: 28.6139,
        lng: 77.2090,
      },
      pricing: {
        basePrice,
        addOnsTotal,
        couponDiscount,
        platformFee,
        gst,
        total,
      },
      arrivalOtp: { otp: '1234' },
      status: 'confirmed',
      payout: {
        amount: Math.round(total * 0.8),
        status: 'pending',
      },
      statusTimeline: [{ status: 'confirmed', updatedBy: 'system' }],
    });
    await testBooking.save();
    console.log(`✓ Booking model pricing verification success. Total: ₹${testBooking.pricing.total}`);

    // Cleanup
    await User.deleteOne({ _id: testUser._id });
    await Worker.deleteOne({ _id: testWorker._id });
    await Booking.deleteOne({ _id: testBooking._id });
    console.log('✓ Cleanup completed.');

    await mongoose.disconnect();
    console.log('DB disconnected successfully. Verification passed!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Verification test failed:', err);
    process.exit(1);
  }
};

testVerification();
