"use client";

import Image from "next/image";
import { Minus, Plus, X } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import type { CartItem } from "@/types";
import { formatCurrency } from "@/lib/utils";

export function CartLineItem({ item }: { item: CartItem }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <div className="flex items-center gap-4 border-b border-moss-100 py-5">
      <div className="petal-frame relative h-20 w-20 flex-shrink-0 bg-moss-100">
        {item.imageUrl && (
          <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
        )}
      </div>

      <div className="flex-1">
        <p className="font-display text-base text-ink">{item.name}</p>
        <p className="font-mono text-sm text-moss-500">{formatCurrency(item.price)} each</p>
      </div>

      <div className="flex items-center rounded-full border border-moss-300">
        <button
          aria-label="Decrease quantity"
          onClick={() => setQuantity(item.productId, item.quantity - 1)}
          className="p-2 text-moss-700 hover:text-ink"
        >
          <Minus size={14} />
        </button>
        <span className="w-6 text-center font-mono text-sm">{item.quantity}</span>
        <button
          aria-label="Increase quantity"
          onClick={() => setQuantity(item.productId, item.quantity + 1)}
          className="p-2 text-moss-700 hover:text-ink"
        >
          <Plus size={14} />
        </button>
      </div>

      <p className="w-24 text-right font-mono text-sm text-ink">
        {formatCurrency(item.price * item.quantity)}
      </p>

      <button
        aria-label={`Remove ${item.name}`}
        onClick={() => removeItem(item.productId)}
        className="text-moss-500 hover:text-rose-500"
      >
        <X size={18} />
      </button>
    </div>
  );
}
