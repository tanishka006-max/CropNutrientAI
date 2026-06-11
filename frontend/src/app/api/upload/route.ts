import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const authHeader = request.headers.get("Authorization");

    const response = await fetch(`${BACKEND_URL}/analysis/predict`, {
      method: "POST",
      headers: authHeader ? { Authorization: authHeader } : {},
      body: formData,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
