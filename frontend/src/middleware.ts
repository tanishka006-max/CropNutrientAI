import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Auth is handled client-side via Zustand + localStorage.
// Middleware only blocks truly public-only paths from authenticated users.
// All protected route checks happen in client components.

export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
