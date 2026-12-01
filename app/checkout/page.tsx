"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { useStore } from "@/components/store-provider";
import { money, orderTotal, shippingFor, whatsappOrderLink, type Order } from "@/lib/omil";

export default function Checkout() {
  const { total, cart, ready, unavailableItems, placeOrder } = useStore();
  const [order, setOrder] = useState<Order>();
  const [needsGst, setNeedsGst] = useState(false);
  const shipping = shippingFor(total);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? "").trim();
    const created = placeOrder({
      customer: `${value("firstName")} ${value("lastName")}`,
      delivery: {
        email: value("email"), phone: value("phone"), address: value("address"),
        city: value("city"), pin: value("pin"), gst: value("gst"),
      },
    });
    if (created) setOrder(created);
  }

  return (
    <SiteShell>
      {order ? (
        <main className="confirmation">
          <div className="eyebrow">{order.id}</div>
          <h1>Order request <em>created.</em></h1>
          <p>{money(orderTotal(order))} including delivery. Your request is saved in this browser.</p>
          <p>Open WhatsApp to review the prepared order message and send it to Omil Farms.</p>
          <div className="action-group confirmation-actions">
            <a href={whatsappOrderLink(order)} target="_blank" rel="noopener noreferrer" className="button primary">Continue to WhatsApp ↗</a>
            <Link href="/profile" className="button outline">View your orders</Link>
          </div>
        </main>
      ) : (
        <main className="checkout-page">
          <div className="page-heading"><h1>Checkout <em>details.</em></h1></div>
          {!ready || !cart.length || unavailableItems.length ? (
            <div className="empty">
              <h2>{!ready ? "Loading your bag…" : unavailableItems.length ? "Some items in your bag are unavailable." : "Your bag is empty."}</h2>
              {ready && <Link href={unavailableItems.length ? "/cart" : "/catalogue"} className="button primary">{unavailableItems.length ? "Review your bag" : "Browse the catalogue"}</Link>}
            </div>
          ) : (
            <div className="checkout-layout">
              <form onSubmit={submit}>
                <section>
                  <h3>Contact</h3>
                  <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
                  <label>Phone number<input name="phone" type="tel" autoComplete="tel" required /></label>
                </section>
                <section>
                  <h3>Delivery address</h3>
                  <div className="form-row">
                    <label>First name<input name="firstName" autoComplete="given-name" required /></label>
                    <label>Last name<input name="lastName" autoComplete="family-name" required /></label>
                  </div>
                  <label>Address<input name="address" autoComplete="street-address" required /></label>
                  <div className="form-row">
                    <label>City<input name="city" autoComplete="address-level2" required /></label>
                    <label>PIN code<input name="pin" autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" title="Enter a six-digit Indian PIN code" required /></label>
                  </div>
                </section>
                <section>
                  <h3>Business invoice</h3>
                  <label className="gst"><input type="checkbox" checked={needsGst} onChange={event => setNeedsGst(event.target.checked)} /> I’d like a GST invoice</label>
                  {needsGst && <label>GSTIN<input name="gst" required maxLength={15} /></label>}
                </section>
                <button className="button primary" type="submit">Create order request · {money(total + shipping)}</button>
              </form>
              <aside className="checkout-summary">
                <small>YOUR BAG</small>
                {cart.map(item => <p key={item.id}><span>{item.name}{item.detail && ` · ${item.detail}`} <b>×{item.quantity}</b></span><strong>{money(item.price * item.quantity)}</strong></p>)}
                <p><span>Demo delivery estimate</span><strong>{shipping ? money(shipping) : "Free"}</strong></p>
                <div><span>Total</span><strong>{money(total + shipping)}</strong></div>
                <p>Payment and delivery are arranged directly with Omil Farms.</p>
              </aside>
            </div>
          )}
        </main>
      )}
    </SiteShell>
  );
}
