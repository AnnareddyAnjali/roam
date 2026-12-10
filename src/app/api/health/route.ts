import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "roam-and-rest-nextjs",
    timestamp: new Date().toISOString(),
  });
}
