"use client";

import { useMemo, useState } from "react";
import axios from "axios";
import { Plus, Minus, Trash2 } from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatCurrency } from "@/lib/utils";

type TicketLine = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
};

export function PosRegister({ products }: { products: ProductDTO[] }) {
  const [query, setQuery] = useState("");
  const [lines, setLines] = useState<TicketLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [completedOrderNumber, setCompletedOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) => p.stock > 0 && (q === "" || p.name.toLowerCase().includes(q))
    );
  }, [products, query]);

  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

  function addLine(product: ProductDTO) {
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((l) =>
          l.productId === product.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [
        ...prev,
        { productId: product.id, name: product.name, price: product.price, quantity: 1, stock: product.stock },
      ];
    });
  }

  function changeQuantity(productId: string, delta: number) {
    setLines((prev) =>
      prev
        .map((l) =>
          l.productId === productId
            ? { ...l, quantity: Math.min(l.stock, Math.max(0, l.quantity + delta)) }
            : l
        )
        .filter((l) => l.quantity > 0)
    );
  }

  function removeLine(productId: string) {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  }

  async function completeSale() {
    setError(null);
    setSubmitting(true);
    try {
      const { data } = await axios.post("/api/orders", {
        channel: "POS",
        customerName: customerName || undefined,
        items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      });
      setCompletedOrderNumber(data.orderNumber);
      setLines([]);
      setCustomerName("");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error ?? "Could not complete sale.");
      } else {
        setError("Could not complete sale.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 sm:grid-cols-[1fr_320px]">
      {/* Product picker */}
      <div className="flex flex-col gap-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search bouquets…"
          className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm focus:border-moss-500"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {filtered.map((product) => (
            <button
              key={product.id}
              onClick={() => addLine(product)}
              className="flex flex-col items-start gap-1 rounded-lg border border-moss-100 p-3 text-left hover:border-moss-500"
            >
              <span className="font-body text-sm text-ink">{product.name}</span>
              <span className="font-mono text-xs text-gold-700">
                {formatCurrency(product.price)}
              </span>
              <span className="font-body text-xs text-moss-500">{product.stock} in stock</span>
            </button>
          ))}
        </div>
      </div>

      {/* Receipt ticket — the POS signature element */}
      <div className="h-fit">
        <div className="ticket-edge-top text-register-paper" />
        <div className="bg-register-paper px-4 py-4 text-register-ink">
          <p className="text-center font-mono text-xs uppercase tracking-[0.2em]">
            FloraSync — Register
          </p>
          <div className="my-3 border-t border-dashed border-register-ink/30" />

          {completedOrderNumber ? (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <p className="font-mono text-sm">Sale complete</p>
              <p className="font-mono text-base">{completedOrderNumber}</p>
              <button
                onClick={() => setCompletedOrderNumber(null)}
                className="mt-2 rounded-full bg-register-ink px-4 py-1.5 font-mono text-xs text-register-paper"
              >
                New sale
              </button>
            </div>
          ) : (
            <>
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer name (optional)"
                className="mb-3 w-full rounded-sm border border-register-ink/30 bg-transparent px-2 py-1 font-mono text-xs"
              />

              {lines.length === 0 ? (
                <p className="py-6 text-center font-mono text-xs text-register-ink/60">
                  Tap a bouquet to add it
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {lines.map((line) => (
                    <li key={line.productId} className="flex items-center gap-2 font-mono text-xs">
                      <span className="flex-1 truncate">{line.name}</span>
                      <button
                        aria-label="Decrease quantity"
                        onClick={() => changeQuantity(line.productId, -1)}
                        className="rounded-full border border-register-ink/30 p-0.5"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="w-4 text-center">{line.quantity}</span>
                      <button
                        aria-label="Increase quantity"
                        onClick={() => changeQuantity(line.productId, 1)}
                        className="rounded-full border border-register-ink/30 p-0.5"
                      >
                        <Plus size={11} />
                      </button>
                      <span className="w-16 text-right">
                        {formatCurrency(line.price * line.quantity)}
                      </span>
                      <button
                        aria-label="Remove line"
                        onClick={() => removeLine(line.productId)}
                        className="text-register-ink/50 hover:text-rose-700"
                      >
                        <Trash2 size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="my-3 border-t border-dashed border-register-ink/30" />
              <div className="flex justify-between font-mono text-sm font-medium">
                <span>TOTAL</span>
                <span>{formatCurrency(total)}</span>
              </div>

              {error && <p className="mt-2 font-mono text-xs text-rose-700">{error}</p>}

              <button
                onClick={completeSale}
                disabled={lines.length === 0 || submitting}
                className="mt-4 w-full rounded-sm bg-register-ink py-2 font-mono text-xs uppercase tracking-wide text-register-paper disabled:opacity-50"
              >
                {submitting ? "Processing…" : "Complete sale"}
              </button>
            </>
          )}
        </div>
        <div className="ticket-edge-bottom text-register-paper" />
      </div>
    </div>
  );
}
