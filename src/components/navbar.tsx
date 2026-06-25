"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useSession, signOut } from "next-auth/react";
import { ShoppingBag, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function Navbar() {
  const { data: session } = useSession();
  const itemCount = useCartStore((s) => s.itemCount());
  const hydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const isStaff = session?.user?.role === "ADMIN" || session?.user?.role === "STAFF";

  return (
    <header className="sticky top-0 z-40 border-b border-moss-100 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <svg width="22" height="22" viewBox="0 0 24 24" className="text-rose-500" aria-hidden>
            <path
              fill="currentColor"
              d="M12 2c1.8 1.8 1.8 4.6 0 6.4C10.2 6.6 10.2 3.8 12 2zM12 15.6c1.8 1.8 1.8 4.6 0 6.4-1.8-1.8-1.8-4.6 0-6.4zM2 12c1.8-1.8 4.6-1.8 6.4 0C6.6 13.8 3.8 13.8 2 12zM15.6 12c1.8-1.8 4.6-1.8 6.4 0-1.8 1.8-4.6 1.8-6.4 0z"
            />
            <circle cx="12" cy="12" r="2.6" fill="currentColor" />
          </svg>
          <span className="font-display text-xl font-medium tracking-tight text-ink">
            FloraSync
          </span>
        </Link>

        <nav className="flex items-center gap-5 font-body text-sm text-moss-700">
          <Link href="/" className="hover:text-ink">
            Shop
          </Link>

          {isStaff && (
            <Link href="/dashboard" className="flex items-center gap-1 hover:text-ink">
              <LayoutDashboard size={16} />
              Dashboard
            </Link>
          )}

          <Link href="/cart" className="relative flex items-center gap-1 hover:text-ink">
            <ShoppingBag size={18} />
            <span>Cart</span>
            {hydrated && itemCount > 0 && (
              <span
                className={cn(
                  "absolute -right-3 -top-2 flex h-5 w-5 items-center justify-center",
                  "rounded-full bg-rose-500 text-[11px] font-semibold text-paper"
                )}
              >
                {itemCount}
              </span>
            )}
          </Link>

          {session?.user ? (
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex items-center gap-1 hover:text-ink"
            >
              <LogOut size={16} />
              Sign out
            </button>
          ) : (
            <Link href="/login" className="flex items-center gap-1 hover:text-ink">
              <UserRound size={16} />
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
