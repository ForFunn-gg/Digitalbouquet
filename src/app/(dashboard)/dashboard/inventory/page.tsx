"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Plus, Minus } from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatCurrency, formatDate, slugify } from "@/lib/utils";

type InventoryLogDTO = {
  id: string;
  productId: string;
  productName: string;
  change: number;
  reason: string;
  createdAt: string;
};

const LOW_STOCK_THRESHOLD = 5;

export default function InventoryDashboardPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [logs, setLogs] = useState<InventoryLogDTO[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    imageUrl: "",
  });

  const loadData = useCallback(async () => {
    const [productsRes, logsRes] = await Promise.all([
      axios.get<ProductDTO[]>("/api/products", { params: { all: "true" } }),
      axios.get<InventoryLogDTO[]>("/api/inventory"),
    ]);
    setProducts(productsRes.data);
    setLogs(logsRes.data);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  async function adjustStock(productId: string, change: number) {
    try {
      await axios.post("/api/inventory", {
        productId,
        change,
        reason: change > 0 ? "Restock" : "Manual correction",
      });
    } catch {
      // stock adjustment failed — will refresh to show current state
    } finally {
      loadData();
    }
  }

  async function toggleActive(product: ProductDTO) {
    try {
      await axios.put(`/api/products/${product.id}`, { isActive: !product.isActive });
    } catch {
      // toggle failed — will refresh to show current state
    } finally {
      loadData();
    }
  }

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    try {
      await axios.post("/api/products", {
        ...newProduct,
        slug: slugify(newProduct.name),
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
      });
      setNewProduct({ name: "", description: "", price: "", stock: "", category: "", imageUrl: "" });
      setShowForm(false);
      loadData();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setFormError(error.response?.data?.error ?? "Could not create product.");
      }
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Inventory</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1 rounded-full bg-ink px-4 py-2 font-body text-sm text-paper hover:bg-moss-700"
        >
          <Plus size={16} /> Add product
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={createProduct}
          className="flex flex-col gap-3 rounded-xl border border-moss-100 p-5 sm:grid sm:grid-cols-2"
        >
          <input
            required
            placeholder="Name"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm"
          />
          <input
            placeholder="Category"
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm"
          />
          <input
            required
            type="number"
            step="0.01"
            placeholder="Price (PHP)"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm"
          />
          <input
            required
            type="number"
            placeholder="Starting stock"
            value={newProduct.stock}
            onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm"
          />
          <input
            placeholder="Image URL"
            value={newProduct.imageUrl}
            onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm sm:col-span-2"
          />
          <textarea
            required
            placeholder="Description"
            value={newProduct.description}
            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm sm:col-span-2"
            rows={2}
          />
          {formError && (
            <p className="font-body text-sm text-rose-700 sm:col-span-2">{formError}</p>
          )}
          <button
            type="submit"
            className="rounded-full bg-ink px-5 py-2 font-body text-sm text-paper hover:bg-moss-700 sm:col-span-2 sm:w-fit"
          >
            Save product
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-moss-100">
        <table className="w-full min-w-[640px] font-body text-sm">
          <thead className="bg-moss-50 text-left text-xs uppercase tracking-wide text-moss-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Adjust</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t border-moss-100">
                <td className="px-4 py-3 text-ink">{product.name}</td>
                <td className="px-4 py-3 font-mono">{formatCurrency(product.price)}</td>
                <td
                  className={`px-4 py-3 font-mono ${
                    product.stock <= LOW_STOCK_THRESHOLD ? "text-rose-700" : ""
                  }`}
                >
                  {product.stock}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleActive(product)}
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      product.isActive
                        ? "bg-moss-100 text-moss-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {product.isActive ? "Active" : "Hidden"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      aria-label="Decrease stock"
                      onClick={() => adjustStock(product.id, -1)}
                      className="rounded-full border border-moss-300 p-1 hover:bg-moss-100"
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      aria-label="Increase stock"
                      onClick={() => adjustStock(product.id, 1)}
                      className="rounded-full border border-moss-300 p-1 hover:bg-moss-100"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg text-ink">Recent stock activity</h2>
        <ul className="flex flex-col gap-1 font-body text-sm text-moss-700">
          {logs.map((log) => (
            <li key={log.id} className="flex justify-between border-b border-moss-100 py-2">
              <span>
                {log.productName} — {log.reason}
              </span>
              <span className={`font-mono ${log.change < 0 ? "text-rose-700" : "text-moss-700"}`}>
                {log.change > 0 ? `+${log.change}` : log.change}
              </span>
              <span className="text-xs text-moss-500">{formatDate(log.createdAt)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
