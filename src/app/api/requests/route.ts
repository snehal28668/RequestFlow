import { NextRequest, NextResponse } from "next/server";
import { getActor } from "@/lib/auth";
import { getRequests, addRequest } from "@/lib/storage";
import { createRequestSchema } from "@/lib/validation";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const actor = getActor(request);
  if (!actor) return NextResponse.json({ error: { code: "UNAUTHENTICATED", message: "Select a valid demo user." } }, { status: 401 });
  const items = getRequests().filter((item) => actor.role === "Reviewer" || item.createdBy === actor.id);
  return NextResponse.json({ data: items });
}
export async function POST(request: NextRequest) {
  const actor = getActor(request);
  if (!actor) return NextResponse.json({ error: { code: "UNAUTHENTICATED", message: "Select a valid demo user." } }, { status: 401 });
  if (actor.role !== "Creator") return NextResponse.json({ error: { code: "FORBIDDEN", message: "Only Creators can create requests." } }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = createRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Please correct the request fields.", details: parsed.error.flatten().fieldErrors } }, { status: 400 });
  const now = new Date().toISOString();
  const item = addRequest({ id: crypto.randomUUID(), ...parsed.data, status: "Draft", createdBy: actor.id, createdAt: now, updatedAt: now });
  return NextResponse.json({ data: item }, { status: 201 });
}