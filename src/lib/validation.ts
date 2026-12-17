import { z } from "zod";
export const createRequestSchema = z.object({
  title: z.string().trim().min(3, "Title must contain at least 3 characters").max(100),
  description: z.string().trim().min(10, "Description must contain at least 10 characters").max(2000)
});
export const actionSchema = z.object({
  action: z.enum(["submit", "approve", "reject", "cancel"])
});