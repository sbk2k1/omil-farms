"use client";

import Link from "next/link";
import { useState } from "react";
import { canBuy, money, tradeInquiry, whatsappProductInquiry, type Product } from "@/lib/omil";
import { useStore } from "./store-provider";

export function ProductDetails({ product, quick = false, onAdd }: { product: Product; quick?: boolean; onAdd?: () => void }) {
  const [size, setSize] = useState(product.packs[0]?.[0]);
  const [added, setAdded] = useState("");
  const { add } = useStore();
  const pack = product.packs.find(([label]) => label === size) ?? product.packs[0];
  const grams = pack?.[0].match(/^(\d+(?:\.\d+)?)\s*g$/i)?.[1];
  const perKilo = grams && Number(grams) > 0 ? pack[1] * 1000 / Number(grams) : null;
  const Heading = quick ? "h2" : "h1";

  return (
    <>
      <div className="modal-image"><img src={product.image} alt={product.name} /><span>From {product.origin}</span></div>
      <div className="modal-copy product-detail-copy">
        <div className="eyebrow">{product.category} · Sold by {product.seller}</div>
        <Heading id={quick ? "quick-view-title" : undefined}>{product.name}</Heading>
        <div className="badges">{product.badges.map(badge => <span key={badge}>{badge}</span>)}</div>
        <h3>Origin story</h3>
        <p>{product.description}</p>
        <dl>
          <div><dt>Origin</dt><dd>{product.origin}</dd></div>
          <div><dt>Suggested uses</dt><dd>{product.uses}</dd></div>
          {product.shelfLife && <div><dt>Shelf life</dt><dd>{product.shelfLife}</dd></div>}
        </dl>
        {product.trade ? <Link className="button primary" href={tradeInquiry(product)}>Request a trade quote →</Link> : product.stock === "By inquiry" ? (
          <a className="button primary" href={whatsappProductInquiry(product)}>Ask about price and availability</a>
        ) : (
          <>
            <fieldset className="product-packs">
              <legend className="field-label">Pack size</legend>
              <div className="pack-pills">
                {product.packs.map(([label, price]) => (
                  <button type="button" onClick={() => { setSize(label); setAdded(""); }} aria-pressed={pack?.[0] === label}
                    className={pack?.[0] === label ? "chosen" : ""} key={label}>{label} <b>{money(price)}</b></button>
                ))}
              </div>
            </fieldset>
            <div className="modal-buy">
              <div aria-live="polite">
                <small>{product.stock}</small>
                {pack && <strong>{money(pack[1])}</strong>}
                {perKilo !== null && <small>{money(perKilo)} / kg</small>}
              </div>
              <button className="button primary" type="button" disabled={!pack || !canBuy(product)} onClick={() => {
                if (!pack) return;
                add({
                  id: `${product.id}-${pack[0]}`, productId: product.id, name: product.name,
                  seller: product.seller, price: pack[1], image: product.image, detail: pack[0],
                });
                setAdded(`${pack[0]} added to your bag.`);
                onAdd?.();
              }}>Add to bag</button>
            </div>
            {added && <p role="status">{added} <Link className="text-link" href="/cart">View bag →</Link></p>}
          </>
        )}
      </div>
    </>
  );
}
