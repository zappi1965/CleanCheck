import { NextResponse } from "next/server";
import { createPilotPhoto, readPilotState } from "@/lib/pilot-store";

export async function GET() {
  const state = await readPilotState();
  return NextResponse.json(state.photos);
}

export async function POST(request: Request) {
  const input = await request.json();
  const photo = await createPilotPhoto(input);
  return NextResponse.json(photo);
}
