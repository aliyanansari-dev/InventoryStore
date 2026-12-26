import { NextResponse } from "next/server";
import { createFirstAdmin, getSetupState } from "@/lib/setup";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const state = await getSetupState();
    return NextResponse.json({ state });
  } catch {
    return NextResponse.json({ state: "unavailable" });
  }
}

export async function POST(request: Request) {
  let body: { name?: unknown; email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (
    typeof body.name !== "string" ||
    typeof body.email !== "string" ||
    typeof body.password !== "string"
  ) {
    return NextResponse.json({ error: "Name, email and password are required." }, { status: 400 });
  }

  try {
    const result = await createFirstAdmin({
      name: body.name,
      email: body.email,
      password: body.password,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not create the admin account. Please try again." },
      { status: 500 }
    );
  }
}
