import { NextResponse } from "next/server";
import { badRequest, handleError, notFound } from "@/lib/api-errors";
import { getPrisma } from "@/lib/prisma";
import { parseId, toProduct, validateProduct } from "@/lib/products";

type Context = { params: Promise<{ id: string }> };

const INVALID_ID = ["The id must be a positive whole number."];

export async function GET(request: Request, { params }: Context) {
  const id = parseId((await params).id);
  if (id === null) return badRequest(INVALID_ID);

  try {
    const row = await getPrisma().product.findUnique({ where: { id } });
    return row ? NextResponse.json(toProduct(row)) : notFound();
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  const id = parseId((await params).id);
  if (id === null) return badRequest(INVALID_ID);

  const { data, errors } = validateProduct(await request.json().catch(() => null));
  if (errors) return badRequest(errors);

  try {
    const row = await getPrisma().product.update({ where: { id }, data });
    return NextResponse.json(toProduct(row));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request, { params }: Context) {
  const id = parseId((await params).id);
  if (id === null) return badRequest(INVALID_ID);

  try {
    await getPrisma().product.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleError(error);
  }
}
