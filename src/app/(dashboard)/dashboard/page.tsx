import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/dashboard/stat-card";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

const LOW_STOCK_THRESHOLD = 5;

export default async function DashboardOverviewPage() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [productCount, lowStockCount, todaysOrders, pendingOrders] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({ where: { isActive: true, stock: { lte: LOW_STOCK_THRESHOLD } } }),
    prisma.order.findMany({ where: { createdAt: { gte: startOfToday } } }),
    prisma.order.count({ where: { status: "PENDING" } }),
  ]);

  const todaysRevenue = todaysOrders.reduce((sum, o) => sum + Number(o.total), 0);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl text-ink">Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active products" value={String(productCount)} />
        <StatCard
          label="Low stock"
          value={String(lowStockCount)}
          hint={`${LOW_STOCK_THRESHOLD} units or fewer`}
        />
        <StatCard label="Orders today" value={String(todaysOrders.length)} />
        <StatCard label="Today's revenue" value={formatCurrency(todaysRevenue)} />
      </div>

      <div className="rounded-xl border border-moss-100 p-5">
        <p className="font-body text-sm text-moss-700">
          <span className="font-medium text-ink">{pendingOrders}</span> online order
          {pendingOrders === 1 ? "" : "s"} waiting on confirmation. Head to{" "}
          <Link href="/dashboard/orders" className="underline">
            Orders
          </Link>{" "}
          to review them.
        </p>
      </div>
    </div>
  );
}
