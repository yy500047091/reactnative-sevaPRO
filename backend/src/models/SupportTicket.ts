import { Schema, model, Document, Types } from 'mongoose';

export interface ISupportMessage {
  sender: {
    id: string;
    role: 'customer' | 'agent' | 'bot';
    name: string;
  };
  message: string;
  type: 'text' | 'image' | 'file';
  attachmentUrl?: string;
  createdAt: Date;
}

export interface ISupportTicket extends Document {
  ticketId: string; // TKT-YYYY-XXXXX
  customerId: Types.ObjectId;
  bookingId?: Types.ObjectId;
  category: 'payment' | 'worker_behavior' | 'service_quality' | 'app_issue' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
  assignedTo?: Types.ObjectId; // Ref to AdminUser/Agent
  messages: ISupportMessage[];
  resolution?: string;
  csatRating?: number; // 1-5
  slaBreached: boolean;
  createdAt: Date;
  resolvedAt?: Date;
  updatedAt: Date;
}

const SupportMessageSchema = new Schema<ISupportMessage>({
  sender: {
    id: { type: String, required: true },
    role: { type: String, enum: ['customer', 'agent', 'bot'], required: true },
    name: { type: String, required: true },
  },
  message: { type: String, required: true },
  type: { type: String, enum: ['text', 'image', 'file'], default: 'text' },
  attachmentUrl: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const SupportTicketSchema = new Schema<ISupportTicket>(
  {
    ticketId: { type: String, required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
    category: {
      type: String,
      enum: ['payment', 'worker_behavior', 'service_quality', 'app_issue', 'other'],
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'waiting_customer', 'resolved', 'closed'],
      default: 'open',
      index: true,
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'AdminUser' },
    messages: [SupportMessageSchema],
    resolution: { type: String },
    csatRating: { type: Number, min: 1, max: 5 },
    slaBreached: { type: Boolean, default: false },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

export const SupportTicket = model<ISupportTicket>('SupportTicket', SupportTicketSchema);
