"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart-store";
import { CartLineItem } from "@/components/cart-line-item";
import { formatCurrency } from "@/lib/utils";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <h1 className="font-display text-2xl text-ink">Your cart is empty</h1>
        <p className="font-body text-moss-500">
          Browse the catalog and add a bouquet to get started.
        </p>
        <Link
          href="/"
          className="mt-2 rounded-full bg-ink px-6 py-2.5 font-body text-sm text-paper hover:bg-moss-700"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 sm:grid-cols-[1fr_320px]">
      <div>
        <h1 className="mb-4 font-display text-2xl text-ink">Your cart</h1>
        {items.map((item) => (
          <CartLineItem key={item.productId} item={item} />
        ))}
      </div>

      <aside className="h-fit rounded-xl border border-moss-100 p-6">
        <h2 className="mb-4 font-display text-lg text-ink">Order summary</h2>
        <div className="flex justify-between font-body text-sm text-moss-700">
          <span>Subtotal</span>
          <span className="font-mono">{formatCurrency(subtotal)}</span>
        </div>
        <p className="mt-1 font-body text-xs text-moss-500">
          Delivery fees, if any, are calculated at checkout.
        </p>
        <Link
          href="/checkout"
          className="mt-5 block w-full rounded-full bg-ink px-6 py-3 text-center font-body text-sm font-medium text-paper hover:bg-moss-700"
        >
          Proceed to checkout
        </Link>
      </aside>
    </div>
  );
}
