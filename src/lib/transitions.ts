import type { Role, RequestStatus } from "@/types/request";
type Action = "submit" | "approve" | "reject" | "cancel";
const rules: Record<Action, { role: Role; from: RequestStatus[]; to: RequestStatus }> = {
  submit: { role: "Creator", from: ["Draft"], to: "Submitted" },
  approve: { role: "Reviewer", from: ["Submitted"], to: "Approved" },
  reject: { role: "Reviewer", from: ["Submitted"], to: "Rejected" },
  // PRD: a Creator may cancel any request that has not been approved.
  cancel: { role: "Creator", from: ["Draft", "Submitted", "Rejected"], to: "Cancelled" }
};
export function getTransition(role: Role, current: RequestStatus, action: Action): RequestStatus {
  const rule = rules[action];
  if (role !== rule.role) throw new Error(`Only ${rule.role} users can ${action} requests.`);
  if (!rule.from.includes(current)) throw new Error(`Cannot ${action} a request with status ${current}.`);
  return rule.to;
}