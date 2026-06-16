import Razorpay from 'razorpay';
import crypto from 'crypto';

const SIMULATION_MODE = process.env.SIMULATION_MODE === 'true';

let razorpayClient: any = null;
if (!SIMULATION_MODE) {
  try {
    razorpayClient = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || '',
      key_secret: process.env.RAZORPAY_KEY_SECRET || '',
    });
  } catch (err) {
    console.error('Failed to initialize Razorpay. Switching to simulation mode.', err);
  }
}

export const createRazorpayOrder = async (bookingId: string, amountInRupees: number) => {
  const amountInPaise = Math.round(amountInRupees * 100);
  
  if (SIMULATION_MODE || !razorpayClient) {
    return {
      orderId: `order_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      amount: amountInPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mockkeyid123',
      simulated: true
    };
  }

  const order = await razorpayClient.orders.create({
    amount: amountInPaise,
    currency: 'INR',
    receipt: bookingId,
    payment_capture: 1,
  });

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID || '',
    simulated: false
  };
};

export const verifyPaymentSignature = (orderId: string, paymentId: string, signature: string): boolean => {
  if (SIMULATION_MODE || orderId.startsWith('order_sim_')) {
    // Simulated orders are auto-verified
    return true;
  }

  const text = `${orderId}|${paymentId}`;
  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(text)
    .digest('hex');

  return generatedSignature === signature;
};

export const transferPayoutToWorker = async (linkedAccountId: string, amountInRupees: number) => {
  const amountInPaise = Math.round(amountInRupees * 100);

  if (SIMULATION_MODE || !razorpayClient) {
    return {
      transferId: `trf_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      status: 'processed',
      amount: amountInPaise,
      simulated: true
    };
  }

  // Razorpay Route Transfer API Call
  // In production, this splits payment or transfers money to linked account
  const transfer = await razorpayClient.transfers.create({
    account: linkedAccountId,
    amount: amountInPaise,
    currency: 'INR',
  });

  return {
    transferId: transfer.id,
    status: transfer.status || 'processed',
    amount: transfer.amount,
    simulated: false
  };
};
