export type InquiryStatus = "New" | "Contacted" | "In Progress" | "Closed" | "Rejected";
export type Plan = "Starter" | "Growth" | "Custom" | "Not Sure";

export interface Inquiry {
  _id: string;
  name: string;
  phone: string;
  email: string;
  serviceCategory: string;
  specificService?: string;
  plan: Plan;
  budget?: string;
  message: string;
  status: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}
