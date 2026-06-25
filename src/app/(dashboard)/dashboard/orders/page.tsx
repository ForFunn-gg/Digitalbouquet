"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import type { OrderDTO } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

const STATUS_OPTIONS = ["PENDING", "PROCESSING", "COMPLETED", "CANCELLED"] as const;
const CHANNEL_FILTERS = ["ALL", "ONLINE", "POS"] as const;

export default function OrdersDashboardPage() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [channelFilter, setChannelFilter] = useState<typeof CHANNEL_FILTERS[number]>("ALL");
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = channelFilter !== "ALL" ? { channel: channelFilter } : {};
      const { data } = await axios.get<OrderDTO[]>("/api/orders", { params });
      setOrders(data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [channelFilter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrders();
  }, [loadOrders]);

  async function updateStatus(orderId: string, status: string) {
    try {
      await axios.patch(`/api/orders/${orderId}`, { status });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: status as OrderDTO["status"] } : o))
      );
    } catch {
      loadOrders();
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Orders</h1>
        <div className="flex gap-2">
          {CHANNEL_FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => setChannelFilter(filter)}
              className={`rounded-full border px-3 py-1 font-body text-xs ${
                channelFilter === filter
                  ? "border-ink bg-ink text-paper"
                  : "border-moss-300 text-moss-700"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="font-body text-sm text-moss-500">Loading orders…</p>
      ) : orders.length === 0 ? (
        <p className="font-body text-sm text-moss-500">No orders yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-moss-100">
          <table className="w-full min-w-[640px] font-body text-sm">
            <thead className="bg-moss-50 text-left text-xs uppercase tracking-wide text-moss-500">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Placed</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-t border-moss-100">
                  <td className="px-4 py-3 font-mono text-xs">{order.orderNumber}</td>
                  <td className="px-4 py-3">{order.channel}</td>
                  <td className="px-4 py-3">{order.customerName ?? "—"}</td>
                  <td className="px-4 py-3 text-moss-700">
                    {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
                  </td>
                  <td className="px-4 py-3 font-mono">{formatCurrency(order.total)}</td>
                  <td className="px-4 py-3 text-moss-500">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className="rounded-md border border-moss-300 bg-white px-2 py-1 text-xs"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
