import { NextResponse } from "next/server";
import { badRequest, handleError } from "@/lib/api-errors";
import { getPrisma } from "@/lib/prisma";
import { toProduct, validateProduct } from "@/lib/products";

export async function GET() {
  try {
    const rows = await getPrisma().product.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json(rows.map(toProduct));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  const { data, errors } = validateProduct(await request.json().catch(() => null));
  if (errors) return badRequest(errors);

  try {
    const row = await getPrisma().product.create({ data });
    return NextResponse.json(toProduct(row), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
