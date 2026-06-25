import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";
import type { ProductDTO } from "@/types";

export const dynamic = "force-dynamic";

async function getProducts(category?: string): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(category ? { category } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return products.map((p) => ({
    ...p,
    price: Number(p.price),
  }));
}

async function getCategories() {
  const rows = await prisma.product.findMany({
    where: { isActive: true, category: { not: null } },
    select: { category: true },
    distinct: ["category"],
  });
  return rows.map((r) => r.category).filter(Boolean) as string[];
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: activeCategory } = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts(activeCategory),
    getCategories(),
  ]);

  return (
    <div className="flex flex-col gap-14">
      <section className="grid gap-8 py-6 sm:grid-cols-[1.3fr_1fr] sm:items-center">
        <div className="flex flex-col gap-5">
          <span className="font-body text-xs uppercase tracking-[0.2em] text-rose-500">
            Cut fresh, every morning
          </span>
          <h1 className="font-display text-4xl leading-[1.05] text-ink sm:text-5xl">
            Bouquets that travel from the counter to your door, in sync.
          </h1>
          <p className="max-w-md font-body text-moss-700">
            Order online or walk in — every stem is tracked from the same shelf, so
            what you see here is what&apos;s actually in the shop right now.
          </p>
        </div>
        <div className="petal-frame relative h-64 w-full bg-moss-100 sm:h-80">
          <div className="flex h-full items-center justify-center font-display text-moss-500">
            Today&apos;s pick: Sakura Dream Bouquet
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <nav className="flex flex-wrap gap-2 font-body text-sm">
          <Link
            href="/"
            className={`rounded-full border px-4 py-1.5 ${
              !activeCategory
                ? "border-ink bg-ink text-paper"
                : "border-moss-300 text-moss-700 hover:border-ink"
            }`}
          >
            All
          </Link>
          {categories.map((category) => (
            <a
              key={category}
              href={`/?category=${encodeURIComponent(category)}`}
              className={`rounded-full border px-4 py-1.5 ${
                activeCategory === category
                  ? "border-ink bg-ink text-paper"
                  : "border-moss-300 text-moss-700 hover:border-ink"
              }`}
            >
              {category}
            </a>
          ))}
        </nav>
      )}

      {products.length === 0 ? (
        <p className="font-body text-moss-500">
          No bouquets here yet — check back soon or try a different category.
        </p>
      ) : (
        <section className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}
    </div>
  );
}
