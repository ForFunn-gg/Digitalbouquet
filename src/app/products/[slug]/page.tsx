import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function getProduct(slug: string) {
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.isActive) return null;
  return { ...product, price: Number(product.price) };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <div className="grid gap-10 sm:grid-cols-2">
      <div className="petal-frame relative aspect-[4/5] w-full bg-moss-100">
        {product.imageUrl && (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="object-cover"
            priority
          />
        )}
      </div>

      <div className="flex flex-col gap-5">
        {product.category && (
          <span className="font-body text-xs uppercase tracking-wide text-moss-500">
            {product.category}
          </span>
        )}
        <h1 className="font-display text-3xl text-ink">{product.name}</h1>
        <p className="font-mono text-xl text-gold-700">{formatCurrency(product.price)}</p>
        <p className="font-body leading-relaxed text-moss-700">{product.description}</p>
        <p className="font-body text-sm text-moss-500">
          {product.stock > 0
            ? `${product.stock} in stock`
            : "Currently out of stock"}
        </p>

        <AddToCartButton product={product} />
      </div>
    </div>
  );
}
