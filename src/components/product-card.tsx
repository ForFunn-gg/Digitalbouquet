import Image from "next/image";
import Link from "next/link";
import type { ProductDTO } from "@/types";
import { formatCurrency } from "@/lib/utils";

export function ProductCard({ product }: { product: ProductDTO }) {
  const outOfStock = product.stock <= 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col gap-3 rounded-md p-1 transition hover:-translate-y-0.5"
    >
      <div className="petal-frame relative aspect-[4/5] w-full bg-moss-100">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-moss-500">
            No image
          </div>
        )}
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-medium text-paper">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-col gap-0.5 px-1">
        {product.category && (
          <span className="font-body text-xs uppercase tracking-wide text-moss-500">
            {product.category}
          </span>
        )}
        <h3 className="font-display text-lg leading-snug text-ink">{product.name}</h3>
        <span className="font-mono text-sm text-gold-700">
          {formatCurrency(product.price)}
        </span>
      </div>
    </Link>
  );
}
