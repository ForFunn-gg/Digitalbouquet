import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const productSchema = z.object({
  name: z.string().min(2, "Name is required"),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().min(10, "Description should be at least 10 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  category: z.string().optional(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});
export type ProductInput = z.infer<typeof productSchema>;

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  customerEmail: z.string().email("Enter a valid email address"),
  notes: z.string().optional(),
  items: z.array(orderItemSchema).min(1, "Cart is empty"),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const posSaleSchema = z.object({
  items: z.array(orderItemSchema).min(1, "Add at least one item"),
  customerName: z.string().optional(),
});
export type PosSaleInput = z.infer<typeof posSaleSchema>;

export const inventoryAdjustSchema = z.object({
  productId: z.string().min(1),
  change: z.coerce.number().int().refine((v) => v !== 0, "Change cannot be zero"),
  reason: z.string().min(2, "A reason is required"),
});
export type InventoryAdjustInput = z.infer<typeof inventoryAdjustSchema>;

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "CANCELLED"]),
});
