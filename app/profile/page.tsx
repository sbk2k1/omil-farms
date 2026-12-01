"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteShell } from "@/components/site-shell";
import { useStore } from "@/components/store-provider";
import { formatDate, money, orderTotal, whatsappOrderLink } from "@/lib/omil";

const tabs = ["Orders", "Quote status", "Delivery details"] as const;

export default function Profile() {
  const [active, setActive] = useState<(typeof tabs)[number]>("Orders");
  const { orders, quotes } = useStore();
  const myOrders = orders.filter(order => order.delivery);
  const myQuotes = quotes.filter(quote => quote.email);
  const latest = myOrders[0]?.delivery;

  return (
    <SiteShell>
      <main className="profile-page">
        <div className="page-heading"><div className="eyebrow">MY OMIL</div><h1>Your <em>account.</em></h1></div>
        <div className="profile-layout">
          <aside aria-label="Account sections">
            {tabs.map(tab => <button className={active === tab ? "active" : ""} aria-pressed={active === tab} key={tab} onClick={() => setActive(tab)}>{tab}<span>→</span></button>)}
          </aside>
          <section className="profile-panel">
            {active === "Orders" && <>
              <h2>Order history</h2>
              {myOrders.length ? myOrders.map(order => (
                <article className="activity-row" key={order.id}>
                  <div>
                    <strong>{order.id}</strong><small>{formatDate(order.date)} · {money(orderTotal(order))}</small>
                    <ul>{order.items.map(item => <li key={item.id}>{item.quantity} × {item.name}{item.detail && ` · ${item.detail}`}</li>)}</ul>
                    {order.status === "Requested" && <a className="workspace-link" href={whatsappOrderLink(order)} target="_blank" rel="noopener noreferrer">Continue to WhatsApp ↗</a>}
                  </div>
                  <span className="listing-status live">{order.status}</span>
                </article>
              )) : <p>Order requests you create will appear here.</p>}
            </>}
            {active === "Quote status" && <>
              <h2>Quote tracker</h2>
              {myQuotes.length ? myQuotes.map(quote => (
                <article className="activity-row" key={quote.id}>
                  <div><strong>{quote.interests.join(", ")}</strong><small>{quote.id} · {formatDate(quote.date)}</small></div>
                  <span className="listing-status live">{quote.status}</span>
                </article>
              )) : <p>Requests from <Link className="workspace-link" href="/bulk-export">Bulk &amp; Export</Link> will appear here.</p>}
            </>}
            {active === "Delivery details" && <>
              <h2>Latest delivery details</h2>
              {latest ? <><p>{latest.address}<br />{latest.city} {latest.pin}</p><p>{latest.email}<br />{latest.phone}</p>{latest.gst && <p>GSTIN {latest.gst}</p>}</>
                : <p>Delivery details are saved when you create an order request.</p>}
            </>}
          </section>
        </div>
      </main>
    </SiteShell>
  );
}
