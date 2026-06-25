import { prisma } from "@/lib/prisma";
import { PosRegister } from "@/components/pos/pos-register";
import type { ProductDTO } from "@/types";

export const dynamic = "force-dynamic";

export default async function PosPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });

  const productDTOs: ProductDTO[] = products.map((p) => ({ ...p, price: Number(p.price) }));

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-2xl text-ink">POS register</h1>
      <PosRegister products={productDTOs} />
    </div>
  );
}
