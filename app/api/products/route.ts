import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET /api/products -> obtener todos los productos
export async function GET() {
  const productos = await prisma.product.findMany();
  return NextResponse.json(productos);
}

// POST /api/products -> crear un producto nuevo
export async function POST(request: Request) {
  const body = await request.json();
  const nuevoProducto = await prisma.product.create({
    data: {
      nombre: body.nombre,
      precio: body.precio,
      stock: body.stock,
      categoria: body.categoria,
    },
  });
  return NextResponse.json(nuevoProducto, { status: 201 });
}
