import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { orderItemSchema, orderStatusSchema } from "@/lib/validations";
import { generateOrderNumber } from "@/lib/utils";

const orderChannelSchema = z.enum(["ONLINE", "POS"]);

function isStaff(role?: string) {
  return role === "ADMIN" || role === "STAFF";
}

const createOrderSchema = z.object({
  channel: z.enum(["ONLINE", "POS"]),
  items: z.array(orderItemSchema).min(1, "Order needs at least one item"),
  customerName: z.string().optional(),
  customerEmail: z.string().email().optional(),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  const session = await auth();
  const body = await request.json();
  const parsed = createOrderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid order" },
      { status: 400 }
    );
  }

  const { channel, items, customerName, customerEmail, notes } = parsed.data;

  // The in-store POS register is staff-only; the storefront checkout is open to anyone.
  if (channel === "POS" && !isStaff(session?.user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (channel === "ONLINE" && !customerEmail) {
    return NextResponse.json(
      { error: "customerEmail is required for online orders" },
      { status: 400 }
    );
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      let total = 0;
      const lineItems: { productId: string; quantity: number; price: number }[] = [];

      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product || !product.isActive) {
          throw new Error(`Product ${item.productId} is unavailable`);
        }
        if (product.stock < item.quantity) {
          throw new Error(`Not enough stock for "${product.name}"`);
        }

        const price = Number(product.price);
        total += price * item.quantity;
        lineItems.push({ productId: product.id, quantity: item.quantity, price });

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const orderNumber = generateOrderNumber(channel);

      const created = await tx.order.create({
        data: {
          orderNumber,
          channel,
          status: channel === "POS" ? "COMPLETED" : "PENDING",
          total,
          customerName: customerName || (channel === "POS" ? "Walk-in" : null),
          customerEmail: customerEmail ?? null,
          notes,
          userId: channel === "ONLINE" ? session?.user?.id ?? null : null,
          items: { create: lineItems },
        },
        include: { items: { include: { product: true } } },
      });

      await tx.inventoryLog.createMany({
        data: lineItems.map((line) => ({
          productId: line.productId,
          change: -line.quantity,
          reason: `Sale — order ${orderNumber}`,
        })),
      });

      return created;
    });

    return NextResponse.json(
      {
        id: order.id,
        orderNumber: order.orderNumber,
        total: Number(order.total),
        status: order.status,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not place order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const session = await auth();
  if (!isStaff(session?.user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const rawChannel = searchParams.get("channel");
  const rawStatus = searchParams.get("status");
  const channel = rawChannel ? orderChannelSchema.safeParse(rawChannel) : null;
  const status = rawStatus ? orderStatusSchema.shape.status.safeParse(rawStatus) : null;

  const orders = await prisma.order.findMany({
    where: {
      ...(channel?.success ? { channel: channel.data } : {}),
      ...(status?.success ? { status: status.data } : {}),
    },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json(
    orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      channel: order.channel,
      status: order.status,
      total: Number(order.total),
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
        price: Number(item.price),
      })),
    }))
  );
}
