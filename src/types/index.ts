export type ProductDTO = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string | null;
  category: string | null;
  stock: number;
  isActive: boolean;
};

export type CartItem = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
  stock: number;
};

export type OrderItemDTO = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
};

export type OrderDTO = {
  id: string;
  orderNumber: string;
  channel: "ONLINE" | "POS";
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED";
  total: number;
  customerName: string | null;
  customerEmail: string | null;
  createdAt: string;
  items: OrderItemDTO[];
};
