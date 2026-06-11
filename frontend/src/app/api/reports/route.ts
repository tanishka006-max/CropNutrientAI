import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const analysisId = searchParams.get("analysisId");
    const authHeader = request.headers.get("Authorization");

    if (!analysisId) {
      const listRes = await fetch(`${BACKEND_URL}/analysis`, {
        headers: authHeader ? { Authorization: authHeader } : {},
      });
      const data = await listRes.json();
      return NextResponse.json(data, { status: listRes.status });
    }

    const response = await fetch(`${BACKEND_URL}/analysis/${analysisId}/report`, {
      headers: authHeader ? { Authorization: authHeader } : {},
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ message: "Failed to fetch reports" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const authHeader = request.headers.get("Authorization");
    const analysisId = body.analysisId as string;

    const response = await fetch(`${BACKEND_URL}/analysis/${analysisId}/report`, {
      method: "GET",
      headers: authHeader ? { Authorization: authHeader } : {},
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ message: "Failed to generate report" }, { status: 500 });
  }
}
