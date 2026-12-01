"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import demo from "@/data/demo.json";
import catalogue from "@/data/products.json";
import {
  canBuy, canManage, collaboratorAccount, itemTotal, newReference, placeholderImage, shippingFor,
  type CartItem, type Order, type Portal, type Product, type Quote,
} from "@/lib/omil";

type DemoState = { cart: CartItem[]; products: Product[]; orders: Order[]; quotes: Quote[]; catalogueVersion: number };
type Store = DemoState & {
  ready: boolean;
  publicProducts: Product[];
  cartCount: number;
  total: number;
  unavailableItems: CartItem[];
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  remove: (id: string) => void;
  saveProduct: (portal: Portal, product: Product, isNew: boolean) => void;
  deleteProduct: (id: string) => void;
  placeOrder: (details: Pick<Order, "customer" | "delivery">) => Order | undefined;
  updateOrder: (id: string, status: Order["status"]) => void;
  requestQuote: (details: Omit<Quote, "id" | "date" | "status">) => Quote;
  updateQuote: (id: string, status: Quote["status"]) => void;
};

const storageKey = "omil-demo-v1";
const catalogueVersion = 2;
const seed: DemoState = {
  catalogueVersion,
  cart: [],
  products: catalogue.map(product => ({
    ...product,
    image: product.image || placeholderImage,
    packs: product.packs.map(([size, price]) => [String(size), Number(price)]),
    stock: product.stock as Product["stock"],
    trade: product.trade as Product["trade"],
    status: "Active",
  })),
  orders: demo.orders as Order[],
  quotes: demo.quotes as Quote[],
};
const StoreContext = createContext<Store | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(seed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const savedState: DemoState = JSON.parse(saved);
        const shawl = seed.products.find(product => product.id === "patterned-khasi-shawl");
        if (shawl && (savedState.catalogueVersion ?? 0) < catalogueVersion) {
          const products = savedState.products.map(product =>
            product.id === shawl.id && product.name === "Patterned Khasi Shawl" ? { ...product, name: shawl.name } : product,
          );
          if (savedState.catalogueVersion === undefined && !products.some(product => product.id === shawl.id)) {
            products.push(shawl);
          }
          setState({ ...savedState, catalogueVersion, products });
        } else {
          setState(savedState);
        }
      } else {
        const legacyCart = localStorage.getItem("omil-cart");
        if (legacyCart) setState({ ...seed, cart: JSON.parse(legacyCart) });
      }
    } catch {
      // Start with the seed if the browser's saved demo data cannot be read.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // The demo can continue in memory if browser storage is unavailable.
      }
    }
  }, [ready, state]);

  const publicProducts = state.products.filter(product => product.status === "Active");
  const unavailableItems: CartItem[] = [];
  const cart = state.cart.map(item => {
    if (item.type === "hamper") {
      const unavailable = item.contents?.some(content => content.productId && !publicProducts.some(product =>
        product.id === content.productId && product.hamper && canBuy(product)));
      if (unavailable) unavailableItems.push(item);
      return item;
    }

    const legacyId = item.detail && item.id.endsWith(`-${item.detail}`)
      ? item.id.slice(0, -(item.detail.length + 1))
      : undefined;
    const product = publicProducts.find(product => product.id === (item.productId ?? legacyId));
    const pack = product?.packs.find(([size]) => size === item.detail);
    if (!product || !pack || !canBuy(product)) {
      unavailableItems.push(item);
      return item;
    }
    return { ...item, productId: product.id, seller: product.seller, name: product.name, price: pack[1], image: product.image };
  });
  const total = itemTotal(cart);

  function saveProduct(portal: Portal, product: Product, isNew: boolean) {
    setState(current => {
      const existing = current.products.find(item => item.id === product.id);
      if (isNew ? existing : !existing || !canManage(portal, existing)) return current;

      const collaboratorListing = portal === "collaborator";
      const updated: Product = {
        ...product,
        seller: collaboratorListing ? collaboratorAccount : product.seller,
        status: collaboratorListing ? (existing?.status === "Active" ? "Active" : "Pending review") : product.status,
      };
      const products = isNew ? [updated, ...current.products] : current.products.map(item => item.id === updated.id ? updated : item);
      return { ...current, products };
    });
  }

  function placeOrder(details: Pick<Order, "customer" | "delivery">) {
    if (!ready || !cart.length || unavailableItems.length) return;
    const order: Order = {
      ...details, id: newReference("OF"),
      date: new Date().toISOString(), status: "Requested", shipping: shippingFor(total), items: cart,
    };
    setState(current => ({ ...current, cart: [], orders: [order, ...current.orders] }));
    return order;
  }

  function requestQuote(details: Omit<Quote, "id" | "date" | "status">) {
    const quote: Quote = { ...details, id: newReference("RFQ"), date: new Date().toISOString(), status: "New" };
    setState(current => ({ ...current, quotes: [quote, ...current.quotes] }));
    return quote;
  }

  const value: Store = {
    ...state,
    ready,
    publicProducts,
    cart,
    total,
    unavailableItems,
    cartCount: cart.reduce((count, item) => count + item.quantity, 0),
    add: (item, quantity = 1) => setState(current => {
      const existing = current.cart.find(line => line.id === item.id);
      const cart = existing
        ? current.cart.map(line => line.id === item.id ? { ...item, quantity: line.quantity + quantity } : line)
        : [...current.cart, { ...item, quantity }];
      return { ...current, cart };
    }),
    remove: id => setState(current => ({ ...current, cart: current.cart.filter(item => item.id !== id) })),
    saveProduct,
    deleteProduct: id => setState(current => ({ ...current, products: current.products.filter(item => item.id !== id) })),
    placeOrder,
    updateOrder: (id, status) => setState(current => ({
      ...current, orders: current.orders.map(order => order.id === id ? { ...order, status } : order),
    })),
    requestQuote,
    updateQuote: (id, status) => setState(current => ({
      ...current, quotes: current.quotes.map(quote => quote.id === id ? { ...quote, status } : quote),
    })),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Store missing");
  return store;
}
