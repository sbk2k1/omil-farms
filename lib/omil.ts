import demo from "@/data/demo.json";

export const omilSeller = "Omil Farms";
export const collaboratorAccount = demo.collaboratorAccount;
export const placeholderImage = "/images/catalogue/collection-hero.jpeg";

export type Portal = "admin" | "collaborator";
export type Pack = [size: string, price: number];
export const listingStatuses = ["Active", "Pending review", "Rejected"] as const;
export const stockOptions = ["In stock", "Limited", "Out of stock", "By inquiry"] as const;

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  packs: Pack[];
  origin: string;
  badges: string[];
  seller: string;
  image: string;
  description: string;
  uses: string;
  shelfLife: string;
  hamper: boolean;
  stock: (typeof stockOptions)[number];
  status: (typeof listingStatuses)[number];
  trade?: "domestic" | "export";
};

type Inclusion = { name: string; seller: string; price: number; productId?: string };
export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  type?: "product" | "hamper";
  detail?: string;
  productId?: string;
  seller?: string;
  contents?: Inclusion[];
};

export const orderStatuses = ["Requested", "Confirmed", "Shipped", "Delivered", "Cancelled"] as const;
export const quoteStatuses = ["New", "Quoted", "Closed"] as const;
export const quoteInterests = [
  "Bulk spices & pantry goods",
  "Fresh Meghalaya pineapple (domestic)",
  "Canned pineapple (export)",
  "Corporate hamper programme",
] as const;

export type Delivery = { email: string; phone: string; address: string; city: string; pin: string; gst: string };
export type Order = {
  id: string;
  date: string;
  customer: string;
  status: (typeof orderStatuses)[number];
  shipping: number;
  items: CartItem[];
  delivery?: Delivery;
};

export type Quote = {
  id: string;
  date: string;
  customer: string;
  company: string;
  email: string;
  interests: string[];
  quantity: string;
  notes: string;
  status: (typeof quoteStatuses)[number];
};

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
export const money = (amount: number) => currency.format(amount);
export const formatDate = (date: string) => dateFormat.format(new Date(date));
export const itemTotal = (items: CartItem[]) => items.reduce((sum, item) => sum + item.price * item.quantity, 0);
export const shippingFor = (subtotal: number) => subtotal >= demo.shipping.freeFrom ? 0 : demo.shipping.fee;
export const orderTotal = (order: Order) => itemTotal(order.items) + order.shipping;
export const canBuy = (product: Product) => !product.trade && product.stock !== "Out of stock" && product.stock !== "By inquiry";
export const canManage = (portal: Portal, product: Product) => portal === "admin" || product.seller === collaboratorAccount;

export function newReference(prefix: string) {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `${prefix}-${Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export const collections = {
  spices: { title: "Meghalaya spices", categories: ["Powdered spices", "Whole spices"] },
  honey: { title: "Meghalaya honey", categories: ["Honey"] },
};

export function tradeInquiry(product: Product) {
  const interest = product.trade === "export" ? 2 : product.trade === "domestic" ? 1 : 0;
  return `/bulk-export?interest=${interest}&product=${encodeURIComponent(product.name)}`;
}

export function whatsappProductInquiry(product: Product) {
  const message = `Hello, I'd like to ask about the price and availability of the ${product.name}.`;
  return `https://wa.me/${demo.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function getCollaboratorOrders(orders: Order[]) {
  return orders.flatMap(order => {
    const lines = order.items.flatMap(item => {
      if (item.type === "hamper") {
        return (item.contents ?? [])
          .filter(content => content.seller === collaboratorAccount)
          .map(content => ({ ...content, quantity: item.quantity, hamper: item.name }));
      }
      return item.seller === collaboratorAccount ? [{
        name: item.name, price: item.price, quantity: item.quantity, hamper: "",
      }] : [];
    });
    return lines.length ? [{ id: order.id, date: order.date, status: order.status, lines }] : [];
  });
}

export function whatsappOrderLink(order: Order) {
  const lines = order.items.flatMap(item => {
    const detail = item.detail ? ` (${item.detail})` : "";
    return [
      `${item.quantity} × ${item.name}${detail} — ${money(item.price * item.quantity)}`,
      ...(item.contents?.map(content => `  • ${content.name}`) ?? []),
    ];
  });
  const message = [
    `Hello Omil Farms, I'd like to confirm order ${order.id}.`,
    "",
    ...lines,
    "",
    `Shipping: ${order.shipping ? money(order.shipping) : "Free"}`,
    `Total: ${money(orderTotal(order))}`,
    `Delivery: ${order.delivery?.city ?? ""} ${order.delivery?.pin ?? ""}`.trim(),
  ].join("\n");
  return `https://wa.me/${demo.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
