import { Schema, model, Document } from 'mongoose';

export interface IAddress {
  label: string; // Home, Work, Other
  line1: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export interface IWalletTransaction {
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  date: Date;
}

export interface IUser extends Document {
  phone: string;
  email?: string;
  name?: string;
  avatar?: string;
  fcmToken?: string;
  addresses: IAddress[];
  wallet: {
    balance: number;
    transactions: IWalletTransaction[];
  };
  referralCode: string;
  referredBy?: string;
  totalReferrals: number;
  isBlocked: boolean;
  blockReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>({
  label: { type: String, required: true },
  line1: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  isDefault: { type: Boolean, default: false },
});

const WalletTransactionSchema = new Schema<IWalletTransaction>({
  type: { type: String, enum: ['credit', 'debit'], required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now },
});

const UserSchema = new Schema<IUser>(
  {
    phone: { type: String, required: true, unique: true, index: true },
    email: { type: String, sparse: true },
    name: { type: String },
    avatar: { type: String },
    fcmToken: { type: String },
    addresses: [AddressSchema],
    wallet: {
      balance: { type: Number, default: 0 },
      transactions: [WalletTransactionSchema],
    },
    referralCode: { type: String, unique: true, required: true },
    referredBy: { type: String },
    totalReferrals: { type: Number, default: 0 },
    isBlocked: { type: Boolean, default: false },
    blockReason: { type: String },
  },
  { timestamps: true }
);

export const User = model<IUser>('User', UserSchema);
