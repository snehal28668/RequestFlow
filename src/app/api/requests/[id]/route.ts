import { NextRequest, NextResponse } from "next/server";
import { getActor } from "@/lib/auth";
import { getRequest } from "@/lib/storage";
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const actor = getActor(request);
  if (!actor) return NextResponse.json({ error: { code: "UNAUTHENTICATED", message: "Select a valid demo user." } }, { status: 401 });
  const { id } = await context.params;
  const item = getRequest(id);
  if (!item) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Request not found." } }, { status: 404 });
  if (actor.role === "Creator" && item.createdBy !== actor.id) return NextResponse.json({ error: { code: "FORBIDDEN", message: "You cannot view this request." } }, { status: 403 });
  return NextResponse.json({ data: item });
}