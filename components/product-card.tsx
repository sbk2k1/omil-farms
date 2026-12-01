"use client";

import Link from "next/link";
import { useState } from "react";
import { canBuy, money, type Product } from "@/lib/omil";
import { ProductModal } from "./product-modal";

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const href = `/catalogue/products/${product.id}`;
  const priceLabel = product.stock === "By inquiry" && !product.trade
    ? "Price on inquiry"
    : product.price ? `From ${money(product.price)}` : product.trade === "export" ? "Export RFQ" : "Bulk RFQ";
  return (
    <>
      <article className={`product-card ${compact ? "compact" : ""}`}>
        <div className="product-image">
          <Link className="product-image-link" href={href} aria-label={`View ${product.name}`}>
            <img src={product.image} alt="" loading="lazy" />
          </Link>
          {product.badges.slice(0, 1).map(badge => <span key={badge}>{badge}</span>)}
          <button type="button" onClick={() => setOpen(true)} aria-label={`Quick view ${product.name}`}>↗</button>
        </div>
        <div className="product-info">
          <small>{product.category} · {product.origin}</small>
          <h3><Link href={href}>{product.name}</Link></h3>
          <p>{product.seller}</p>
          <strong>{priceLabel}</strong>
          {!canBuy(product) && !product.trade && product.stock !== "By inquiry" && <small className="product-stock">{product.stock}</small>}
        </div>
      </article>
      {open && <ProductModal product={product} onClose={() => setOpen(false)} />}
    </>
  );
}
