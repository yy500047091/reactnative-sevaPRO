import { Schema, model, Document, Types } from 'mongoose';

export interface IBookingTimeline {
  status: string;
  timestamp: Date;
  note?: string;
  updatedBy: 'customer' | 'worker' | 'admin' | 'system';
}

export interface ILocationPoint {
  lat: number;
  lng: number;
  timestamp: Date;
}

export interface IBooking extends Document {
  bookingId: string; // SRV-YYYY-XXXXX
  customerId: Types.ObjectId;
  workerId?: Types.ObjectId;
  serviceId: string; // e.g. plumbing
  subServiceId: string; // e.g. leak_repair
  addOns: {
    id: string;
    name: string;
    price: number;
  }[];
  status: 'pending' | 'confirmed' | 'worker_assigned' | 'en_route' | 'arrived' | 'in_progress' | 'completed' | 'cancelled';
  scheduledAt: Date;
  address: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
    lat: number;
    lng: number;
    landmark?: string;
  };
  pricing: {
    basePrice: number;
    addOnsTotal: number;
    couponDiscount: number;
    platformFee: number;
    gst: number;
    total: number;
  };
  couponCode?: string;
  payment: {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    method?: string;
    status: 'pending' | 'paid' | 'failed' | 'refunded';
    paidAt?: Date;
  };
  payout: {
    amount: number;
    razorpayPayoutId?: string;
    status: 'pending' | 'processed' | 'failed';
    processedAt?: Date;
  };
  arrivalOtp: {
    otp: string;
    verifiedAt?: Date;
  };
  completionPhoto?: string;
  statusTimeline: IBookingTimeline[];
  workerLocationHistory: ILocationPoint[];
  notes?: string;
  rating?: Types.ObjectId; // Links to Review
  cancellation?: {
    reason: string;
    cancelledBy: 'customer' | 'worker' | 'admin';
    refundAmount: number;
    refundStatus: 'no_refund' | 'pending' | 'processed' | 'failed';
  };
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    workerId: { type: Schema.Types.ObjectId, ref: 'Worker', index: true },
    serviceId: { type: String, required: true },
    subServiceId: { type: String, required: true },
    addOns: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'worker_assigned', 'en_route', 'arrived', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    scheduledAt: { type: Date, required: true },
    address: {
      line1: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      landmark: { type: String },
    },
    pricing: {
      basePrice: { type: Number, required: true },
      addOnsTotal: { type: Number, required: true },
      couponDiscount: { type: Number, default: 0 },
      platformFee: { type: Number, required: true },
      gst: { type: Number, required: true },
      total: { type: Number, required: true },
    },
    couponCode: { type: String },
    payment: {
      razorpayOrderId: { type: String },
      razorpayPaymentId: { type: String },
      razorpaySignature: { type: String },
      method: { type: String },
      status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
      paidAt: { type: Date },
    },
    payout: {
      amount: { type: Number, required: true },
      razorpayPayoutId: { type: String },
      status: { type: String, enum: ['pending', 'processed', 'failed'], default: 'pending' },
      processedAt: { type: Date },
    },
    arrivalOtp: {
      otp: { type: String, required: true },
      verifiedAt: { type: Date },
    },
    completionPhoto: { type: String },
    statusTimeline: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String },
        updatedBy: { type: String, enum: ['customer', 'worker', 'admin', 'system'], required: true },
      },
    ],
    workerLocationHistory: [
      {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    notes: { type: String },
    rating: { type: Schema.Types.ObjectId, ref: 'Review' },
    cancellation: {
      reason: { type: String },
      cancelledBy: { type: String, enum: ['customer', 'worker', 'admin'] },
      refundAmount: { type: Number, default: 0 },
      refundStatus: { type: String, enum: ['no_refund', 'pending', 'processed', 'failed'], default: 'no_refund' },
    },
    adminNotes: { type: String },
  },
  { timestamps: true }
);

export const Booking = model<IBooking>('Booking', BookingSchema);
