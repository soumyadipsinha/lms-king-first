import { Schema, model, Document } from "mongoose";

interface Transaction extends Document {
  userId: string;
  transactionId: string;
  dateTime: Date;
  courseId: string;
  paymentProvider: 'stripe';
  amount?: number;
  createdAt: Date;
  updatedAt: Date;
}
const transactionSchema = new Schema<Transaction>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    transactionId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    dateTime: {
      type: Date,
      required: true,
      default: Date.now
    },
    courseId: {
      type: String,
      required: true,
      index: true
    },
    paymentProvider: {
      type: String,
      enum: ["stripe"],
      required: true,
    },
    amount: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
    strict: false
  }
);
transactionSchema.index({ userId: 1, dateTime: -1 });
transactionSchema.index({ courseId: 1, dateTime: -1 });

const Transaction = model<Transaction>("Transaction", transactionSchema);
export default Transaction;
