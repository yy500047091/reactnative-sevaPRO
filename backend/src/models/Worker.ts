import { Schema, model, Document } from 'mongoose';

export interface IWorkerService {
  categoryId: string; // Plumbing, Electrical, Cleaning, etc.
  experienceYears: number;
  subServices: string[]; // List of subService ids
}

export interface IDocumentDetail {
  url: string;
  uploadedAt: Date;
  status: 'pending' | 'verified' | 'rejected';
}

export interface IWorkerDocuments {
  aadhaarFront?: IDocumentDetail;
  aadhaarBack?: IDocumentDetail;
  pan?: IDocumentDetail;
  selfie?: IDocumentDetail;
  policeCertificate?: IDocumentDetail;
  bankProof?: IDocumentDetail;
}

export interface IWorker extends Document {
  phone: string;
  email: string;
  name: string;
  avatar?: string;
  fcmToken?: string;
  services: IWorkerService[];
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  serviceRadius: number; // in km
  serviceAreas: string[];
  documents: IWorkerDocuments;
  bankDetails: {
    accountNumber: string;
    ifsc: string;
    bankName: string;
    accountHolderName: string;
    upiId?: string;
  };
  razorpayLinkedAccountId?: string;
  status: 'pending' | 'approved' | 'suspended' | 'rejected';
  rejectionReason?: string;
  availability: {
    days: number[]; // 0-6 (0=Sunday)
    hours: {
      start: string; // e.g. "09:00"
      end: string;   // e.g. "18:00"
    };
  };
  isOnline: boolean;
  stats: {
    totalJobs: number;
    completionRate: number;
    acceptanceRate: number;
    avgResponseTime: number; // in minutes
  };
  rating: {
    average: number;
    count: number;
  };
  earnings: {
    total: number;
    pending: number;
    withdrawn: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const DocumentDetailSchema = new Schema<IDocumentDetail>({
  url: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
});

const WorkerSchema = new Schema<IWorker>(
  {
    phone: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    avatar: { type: String },
    fcmToken: { type: String },
    services: [
      {
        categoryId: { type: String, required: true },
        experienceYears: { type: Number, required: true },
        subServices: [{ type: String }],
      },
    ],
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    serviceRadius: { type: Number, default: 10 }, // default 10km
    serviceAreas: [{ type: String }],
    documents: {
      aadhaarFront: DocumentDetailSchema,
      aadhaarBack: DocumentDetailSchema,
      pan: DocumentDetailSchema,
      selfie: DocumentDetailSchema,
      policeCertificate: DocumentDetailSchema,
      bankProof: DocumentDetailSchema,
    },
    bankDetails: {
      accountNumber: { type: String, required: true },
      ifsc: { type: String, required: true },
      bankName: { type: String, required: true },
      accountHolderName: { type: String, required: true },
      upiId: { type: String },
    },
    razorpayLinkedAccountId: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'suspended', 'rejected'], default: 'pending' },
    rejectionReason: { type: String },
    availability: {
      days: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
      hours: {
        start: { type: String, default: '09:00' },
        end: { type: String, default: '18:00' },
      },
    },
    isOnline: { type: Boolean, default: false, index: true },
    stats: {
      totalJobs: { type: Number, default: 0 },
      completionRate: { type: Number, default: 100 },
      acceptanceRate: { type: Number, default: 100 },
      avgResponseTime: { type: Number, default: 0 },
    },
    rating: {
      average: { type: Number, default: 5.0 },
      count: { type: Number, default: 0 },
    },
    earnings: {
      total: { type: Number, default: 0 },
      pending: { type: Number, default: 0 },
      withdrawn: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// Enable geospatial queries on location field
WorkerSchema.index({ location: '2dsphere' });

export const Worker = model<IWorker>('Worker', WorkerSchema);
