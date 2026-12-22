import { NextResponse } from "next/server";

export function badRequest(errors: string[]) {
  return NextResponse.json({ errors }, { status: 400 });
}

export function notFound() {
  return NextResponse.json({ errors: ["Product not found."] }, { status: 404 });
}

// P2025 is the Prisma code for "record not found".
export function handleError(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
    return notFound();
  }
  console.error(error);
  return NextResponse.json({ errors: ["Something went wrong. Try again."] }, { status: 500 });
}
