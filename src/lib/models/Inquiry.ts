import mongoose, { Schema, Document } from "mongoose";

export interface IInquiry extends Document {
  name: string;
  phone: string;
  email: string;
  serviceCategory: string;
  specificService?: string;
  plan: string;
  budget?: string;
  message: string;
  status: string;
  adminNotes?: string;
}

const InquirySchema = new Schema<IInquiry>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    serviceCategory: { type: String, required: true },
    specificService: { type: String },
    plan: { type: String, default: "Not Sure" },
    budget: { type: String },
    message: { type: String, required: true },
    status: { type: String, default: "New", enum: ["New", "Contacted", "In Progress", "Closed", "Rejected"] },
    adminNotes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Inquiry || mongoose.model<IInquiry>("Inquiry", InquirySchema);
