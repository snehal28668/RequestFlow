import { NextRequest, NextResponse } from "next/server";
import { getActor } from "@/lib/auth";
import { getRequest } from "@/lib/storage";
import { actionSchema } from "@/lib/validation";
import { getTransition } from "@/lib/transitions";
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const actor = getActor(request);
  if (!actor) return NextResponse.json({ error: { code: "UNAUTHENTICATED", message: "Select a valid demo user." } }, { status: 401 });
  const { id } = await context.params;
  const item = getRequest(id);
  if (!item) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Request not found." } }, { status: 404 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Action must be submit, approve, reject, or cancel." } }, { status: 400 });
  if (actor.role === "Creator" && item.createdBy !== actor.id) return NextResponse.json({ error: { code: "FORBIDDEN", message: "You can only manage your own requests." } }, { status: 403 });
  try {
    item.status = getTransition(actor.role, item.status, parsed.data.action);
    item.updatedAt = new Date().toISOString();
    return NextResponse.json({ data: item });
  } catch (error) {
    return NextResponse.json({ error: { code: "INVALID_TRANSITION", message: error instanceof Error ? error.message : "Invalid status transition." } }, { status: 409 });
  }
}