import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validations";

function isStaff(role?: string) {
  return role === "ADMIN" || role === "STAFF";
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ ...product, price: Number(product.price) });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!isStaff(session?.user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = productSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Stock changes here are direct edits — log them for the audit trail, distinct
  // from POS sales / restocks which go through /api/inventory.
  if (
    parsed.data.stock !== undefined &&
    parsed.data.stock !== existing.stock
  ) {
    await prisma.inventoryLog.create({
      data: {
        productId: existing.id,
        change: parsed.data.stock - existing.stock,
        reason: "Manual stock edit",
      },
    });
  }

  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...parsed.data,
      imageUrl: parsed.data.imageUrl === undefined ? existing.imageUrl : (parsed.data.imageUrl || null),
    },
  });

  return NextResponse.json({ ...updated, price: Number(updated.price) });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!isStaff(session?.user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Soft delete — keeps the product around for historical order references.
  const updated = await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });

  return NextResponse.json({ ...updated, price: Number(updated.price) });
}
