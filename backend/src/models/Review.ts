import { Schema, model, Document, Types } from 'mongoose';

export interface IReview extends Document {
  bookingId: Types.ObjectId;
  customerId: Types.ObjectId;
  workerId: Types.ObjectId;
  overallRating: number; // 1-5
  attributeRatings: {
    quality: number;
    punctuality: number;
    behavior: number;
    cleanliness: number;
  };
  comment?: string;
  photos: string[];
  workerResponse?: string;
  isHidden: boolean;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    workerId: { type: Schema.Types.ObjectId, ref: 'Worker', required: true, index: true },
    overallRating: { type: Number, required: true, min: 1, max: 5 },
    attributeRatings: {
      quality: { type: Number, required: true, min: 1, max: 5 },
      punctuality: { type: Number, required: true, min: 1, max: 5 },
      behavior: { type: Number, required: true, min: 1, max: 5 },
      cleanliness: { type: Number, required: true, min: 1, max: 5 },
    },
    comment: { type: String },
    photos: [{ type: String }],
    workerResponse: { type: String },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Review = model<IReview>('Review', ReviewSchema);
