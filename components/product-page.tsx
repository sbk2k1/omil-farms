"use client";

import Link from "next/link";
import { collections } from "@/lib/omil";
import { ProductDetails } from "./product-details";
import { RootBridgeLoader } from "./root-bridge";
import { SiteShell } from "./site-shell";
import { useStore } from "./store-provider";

export function ProductPage({ id }: { id: string }) {
  const { publicProducts, ready } = useStore();
  const product = publicProducts.find(product => product.id === id);
  const collection = Object.entries(collections).find(([, entry]) => product && entry.categories.includes(product.category));

  return (
    <SiteShell>
      <main className="product-page">
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link href="/catalogue">Catalogue</Link>
          {collection && <><span aria-hidden="true">/</span><Link href={`/catalogue/${collection[0]}`}>{collection[1].title}</Link></>}
        </nav>
        {product ? (
          <section className="product-detail"><ProductDetails key={product.id} product={product} /></section>
        ) : ready ? <p role="status">This listing is unavailable.</p> : <RootBridgeLoader label="Loading product…" />}
      </main>
    </SiteShell>
  );
}
