import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validations";

function isStaff(role?: string) {
  return role === "ADMIN" || role === "STAFF";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("all") === "true";

  if (includeInactive) {
    const session = await auth();
    if (!isStaff(session?.user?.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const products = await prisma.product.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    products.map((p) => ({ ...p, price: Number(p.price) }))
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!isStaff(session?.user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const existingSlug = await prisma.product.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (existingSlug) {
    return NextResponse.json(
      { error: "A product with that slug already exists." },
      { status: 409 }
    );
  }

  const product = await prisma.product.create({
    data: {
      ...parsed.data,
      imageUrl: parsed.data.imageUrl || null,
    },
  });

  if (product.stock > 0) {
    await prisma.inventoryLog.create({
      data: {
        productId: product.id,
        change: product.stock,
        reason: "Initial stock on product creation",
      },
    });
  }

  return NextResponse.json({ ...product, price: Number(product.price) }, { status: 201 });
}
