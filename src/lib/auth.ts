import type { NextRequest } from "next/server";
import type { Role } from "@/types/request";
export function getActor(request: NextRequest): { id: string; role: Role } | null {
  const id = request.headers.get("x-user-id");
  const role = request.headers.get("x-user-role");
  if (!id || (role !== "Creator" && role !== "Reviewer")) return null;
  return { id, role };
}
// Assessment demo only: headers simulate a selected user. Replace with real
// authenticated sessions and server-side role lookup before production use.