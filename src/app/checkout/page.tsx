"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import axios from "axios";
import { useCartStore } from "@/store/cart-store";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations";
import { formatCurrency } from "@/lib/utils";

export default function CheckoutPage() {
  const { data: session } = useSession();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const clear = useCartStore((s) => s.clear);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: session?.user?.name ?? "",
      customerEmail: session?.user?.email ?? "",
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    },
  });

  async function onSubmit(values: CheckoutInput) {
    setServerError(null);
    try {
      const response = await axios.post("/api/orders", {
        channel: "ONLINE",
        customerName: values.customerName,
        customerEmail: values.customerEmail,
        notes: values.notes,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      setConfirmedOrderNumber(response.data.orderNumber);
      clear();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(error.response?.data?.error ?? "Could not place order.");
      } else {
        setServerError("Could not place order.");
      }
    }
  }

  if (confirmedOrderNumber) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <h1 className="font-display text-2xl text-ink">Order placed</h1>
        <p className="font-body text-moss-700">
          Your order number is{" "}
          <span className="font-mono text-ink">{confirmedOrderNumber}</span>. We&apos;ll
          email you when it&apos;s ready.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="py-20 text-center font-body text-moss-500">
        Your cart is empty — add a bouquet before checking out.
      </p>
    );
  }

  return (
    <div className="grid gap-10 sm:grid-cols-[1fr_320px]">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <h1 className="font-display text-2xl text-ink">Checkout</h1>

        <label className="flex flex-col gap-1.5">
          <span className="font-body text-sm text-moss-700">Full name</span>
          <input
            {...register("customerName")}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm focus:border-moss-500"
          />
          {errors.customerName && (
            <span className="font-body text-xs text-rose-700">
              {errors.customerName.message}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-body text-sm text-moss-700">Email</span>
          <input
            type="email"
            {...register("customerEmail")}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm focus:border-moss-500"
          />
          {errors.customerEmail && (
            <span className="font-body text-xs text-rose-700">
              {errors.customerEmail.message}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-body text-sm text-moss-700">Notes (optional)</span>
          <textarea
            {...register("notes")}
            rows={3}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm focus:border-moss-500"
            placeholder="Card message, delivery instructions, etc."
          />
        </label>

        {serverError && (
          <p className="font-body text-sm text-rose-700">{serverError}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-ink px-6 py-3 font-body text-sm font-medium text-paper hover:bg-moss-700 disabled:opacity-60"
        >
          {isSubmitting ? "Placing order…" : "Place order"}
        </button>
      </form>

      <aside className="h-fit rounded-xl border border-moss-100 p-6">
        <h2 className="mb-4 font-display text-lg text-ink">Order summary</h2>
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex justify-between font-body text-sm text-moss-700"
            >
              <span>
                {item.name} &times; {item.quantity}
              </span>
              <span className="font-mono">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-moss-100 pt-4 font-body text-sm font-medium text-ink">
          <span>Total</span>
          <span className="font-mono">{formatCurrency(subtotal)}</span>
        </div>
      </aside>
    </div>
  );
}
