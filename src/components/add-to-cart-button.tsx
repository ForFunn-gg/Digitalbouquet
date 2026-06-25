"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag, Check } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import type { ProductDTO } from "@/types";

export function AddToCartButton({ product }: { product: ProductDTO }) {
  const addItem = useCartStore((s) => s.addItem);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      quantity
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  }

  if (outOfStock) {
    return (
      <button
        disabled
        className="w-full cursor-not-allowed rounded-full bg-moss-100 px-6 py-3 font-body text-sm font-medium text-moss-500"
      >
        Sold out — check back soon
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center rounded-full border border-moss-300">
        <button
          aria-label="Decrease quantity"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="p-2.5 text-moss-700 hover:text-ink"
        >
          <Minus size={16} />
        </button>
        <span className="w-8 text-center font-mono text-sm">{quantity}</span>
        <button
          aria-label="Increase quantity"
          onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
          className="p-2.5 text-moss-700 hover:text-ink"
        >
          <Plus size={16} />
        </button>
      </div>

      <button
        onClick={handleAdd}
        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 font-body text-sm font-medium text-paper transition hover:bg-moss-700"
      >
        {justAdded ? <Check size={16} /> : <ShoppingBag size={16} />}
        {justAdded ? "Added to cart" : "Add to cart"}
      </button>
    </div>
  );
}
