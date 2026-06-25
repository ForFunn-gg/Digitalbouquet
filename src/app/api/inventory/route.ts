import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { inventoryAdjustSchema } from "@/lib/validations";

function isStaff(role?: string) {
  return role === "ADMIN" || role === "STAFF";
}

export async function GET() {
  const session = await auth();
  if (!isStaff(session?.user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const logs = await prisma.inventoryLog.findMany({
    include: { product: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(
    logs.map((log) => ({
      id: log.id,
      productId: log.productId,
      productName: log.product.name,
      change: log.change,
      reason: log.reason,
      createdAt: log.createdAt,
    }))
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!isStaff(session?.user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = inventoryAdjustSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { productId, change, reason } = parsed.data;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  if (product.stock + change < 0) {
    return NextResponse.json(
      { error: "Adjustment would make stock negative" },
      { status: 400 }
    );
  }

  const [updated] = await prisma.$transaction([
    prisma.product.update({
      where: { id: productId },
      data: { stock: { increment: change } },
    }),
    prisma.inventoryLog.create({ data: { productId, change, reason } }),
  ]);

  return NextResponse.json({ ...updated, price: Number(updated.price) });
}
