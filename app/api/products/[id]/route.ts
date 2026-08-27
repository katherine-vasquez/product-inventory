import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET /api/products/:id -> obtener un producto específico
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const producto = await prisma.product.findUnique({
    where: { id: Number(id) },
  });

  if (!producto) {
    return NextResponse.json({ mensaje: "Producto no encontrado" }, { status: 404 });
  }

  return NextResponse.json(producto);
}

// DELETE /api/products/:id -> eliminar un producto
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.product.delete({
    where: { id: Number(id) },
  });

  return new NextResponse(null, { status: 204 });
}
