export const ROLES = ["Creator", "Reviewer"] as const;
export type Role = (typeof ROLES)[number];
export const STATUSES = ["Draft", "Submitted", "Approved", "Rejected", "Cancelled"] as const;
export type RequestStatus = (typeof STATUSES)[number];
export interface RequestItem {
  id: string; title: string; description: string; status: RequestStatus;
  createdBy: string; createdAt: string; updatedAt: string;
}