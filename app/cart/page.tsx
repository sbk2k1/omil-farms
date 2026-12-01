"use client";

import Link from "next/link";
import demo from "@/data/demo.json";
import { SiteShell } from "@/components/site-shell";
import { useStore } from "@/components/store-provider";
import { money, placeholderImage, shippingFor } from "@/lib/omil";

export default function Cart() {
  const { cart, remove, total, ready, unavailableItems } = useStore();
  const shipping = shippingFor(total);

  return (
    <SiteShell>
      <main className="cart-page">
        <div className="page-heading"><h1>Your <em>bag.</em></h1></div>
        {!cart.length ? (
          <div className="empty"><h2>{ready ? "Your bag is empty." : "Loading your bag…"}</h2>{ready && <Link className="button primary" href="/catalogue">Explore the collection</Link>}</div>
        ) : (
          <div className="cart-layout">
            <section className="cart-items" aria-label="Bag items">
              {cart.map(item => (
                <article key={item.id}>
                  <img src={item.image || placeholderImage} alt="" />
                  <div>
                    <small>{item.type === "hamper" ? "GIFT HAMPER" : item.seller}</small>
                    <h3>{item.name}</h3>
                    {item.detail && <p>{item.detail}</p>}
                    {item.contents?.length ? <details><summary>Hamper contents</summary><ul>{item.contents.map((content, index) => <li key={index}>{content.name}</li>)}</ul></details> : null}
                    {unavailableItems.some(unavailable => unavailable.id === item.id) && <p className="unavailable-item">{item.type === "hamper" ? "A product in this hamper is unavailable." : "This pack is currently unavailable."}</p>}
                    <button type="button" aria-label={`Remove ${item.name} ${item.detail ?? ""}`.trim()} onClick={() => remove(item.id)}>Remove</button>
                  </div>
                  <div><strong>{money(item.price * item.quantity)}</strong><span>Qty {item.quantity}</span></div>
                </article>
              ))}
            </section>
            <aside className="order-summary">
              <small>ORDER SUMMARY</small>
              <p><span>Subtotal</span><b>{money(total)}</b></p>
              <p><span>Demo delivery estimate</span><b>{shipping ? money(shipping) : "Free"}</b></p>
              <div><span>Total</span><strong>{money(total + shipping)}</strong></div>
              {unavailableItems.length ? <p>Remove unavailable items to continue.</p> : <Link className="button primary" href="/checkout">Proceed to checkout →</Link>}
              <small>Free domestic delivery from {money(demo.shipping.freeFrom)}</small>
            </aside>
          </div>
        )}
      </main>
    </SiteShell>
  );
}
