"use client";

import Link from "next/link";
import { useState } from "react";
import demo from "@/data/demo.json";
import {
  canManage, collaboratorAccount, formatDate, getCollaboratorOrders, money, orderStatuses, orderTotal, quoteStatuses,
  type Order, type Portal, type Quote,
} from "@/lib/omil";
import { CatalogueManager } from "./catalogue-manager";
import { SiteShell } from "./site-shell";
import { useStore } from "./store-provider";

const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const commission = demo.partners.find(partner => partner.name === collaboratorAccount)?.commissionPercent ?? 0;

export function Dashboard({ collaborator = false, catalogue = false, analytics = false }: {
  collaborator?: boolean; catalogue?: boolean; analytics?: boolean;
}) {
  const portal: Portal = collaborator ? "collaborator" : "admin";
  const home = `/${portal}`;
  return (
    <SiteShell>
      <main className="dashboard workspace">
        <section className="dashboard-head">
          <div>
            <div className="eyebrow">{collaborator ? "Collaborator portal" : "Omil Admin"}</div>
            <h1>{catalogue ? "Manage catalogue" : analytics ? "Analytics" : collaborator ? collaboratorAccount : "Omil Farms HQ"}</h1>
            {(catalogue || analytics) && <p>{collaborator ? collaboratorAccount : "Omil Farms HQ"}</p>}
          </div>
          {!catalogue && !analytics && (
            <div className="action-group"><Link className="button outline" href={`${home}/analytics`}>View analytics</Link>
              <Link className="button primary" href={`${home}/catalogue`}>Manage catalogue</Link></div>
          )}
        </section>
        {catalogue ? <CatalogueManager portal={portal} /> : analytics ? <Analytics portal={portal} /> : collaborator ? <CollaboratorOverview /> : <AdminOverview />}
      </main>
    </SiteShell>
  );
}

function Metrics({ values }: { values: [string, string | number][] }) {
  return <section className="kpis" aria-label="Key metrics">
    {values.map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
  </section>;
}

function AdminOverview() {
  const { products, orders, quotes, ready, updateOrder, updateQuote } = useStore();
  const pending = products.filter(product => product.status === "Pending review");

  return (
    <>
      <Metrics values={[
        ["Active SKUs", products.filter(product => product.status === "Active").length],
        ["Open orders", orders.filter(order => !["Delivered", "Cancelled"].includes(order.status)).length],
        ["New RFQs", quotes.filter(quote => quote.status === "New").length],
        ["Active collaborators", demo.partners.length],
      ]} />
      <div className="workspace-columns">
        <section className="workspace-card">
          <header><h2>Orders</h2><span>{orders.length}</span></header>
          {orders.slice().sort((a, b) => b.date.localeCompare(a.date)).map(order => (
            <article className="activity-row" key={order.id}>
              <div>
                <strong>{order.id} · {order.customer}</strong>
                <small>{formatDate(order.date)} · {money(orderTotal(order))}</small>
                <ul>{order.items.map(item => <li key={item.id}>{item.quantity} × {item.name}{item.detail && ` · ${item.detail}`}</li>)}</ul>
              </div>
              <label>Status<select aria-label={`Status for ${order.id}`} value={order.status} disabled={!ready}
                onChange={event => updateOrder(order.id, event.target.value as Order["status"])}>
                {orderStatuses.map(status => <option key={status}>{status}</option>)}
              </select></label>
            </article>
          ))}
        </section>
        <div className="workspace-stack">
          <section className="workspace-card">
            <header><h2>Listing approvals</h2><span>{pending.length} pending</span></header>
            {pending.length ? <>
              {pending.map(product => (
                <div className="activity-row" key={product.id}><div><strong>{product.name}</strong><small>{product.seller}</small></div></div>
              ))}
              <p className="workspace-empty"><Link className="workspace-link" href="/admin/catalogue">Review in catalogue →</Link></p>
            </> : <p className="workspace-empty">No listings are awaiting review.</p>}
          </section>
          <section className="workspace-card">
            <header><h2>Quote requests</h2><span>{quotes.length}</span></header>
            {quotes.slice().sort((a, b) => b.date.localeCompare(a.date)).map(quote => (
              <article className="activity-row" key={quote.id}>
                <div>
                  <strong>{quote.interests.join(", ")}</strong>
                  <small>{quote.id} · {quote.company || quote.customer}{quote.quantity && ` · ${quote.quantity}`}</small>
                  {quote.notes && <p>{quote.notes}</p>}
                </div>
                <label>Status<select aria-label={`Status for ${quote.id}`} value={quote.status} disabled={!ready}
                  onChange={event => updateQuote(quote.id, event.target.value as Quote["status"])}>
                  {quoteStatuses.map(status => <option key={status}>{status}</option>)}
                </select></label>
              </article>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}

function CollaboratorOverview() {
  const { products, orders } = useStore();
  const own = products.filter(product => canManage("collaborator", product));
  const activity = getCollaboratorOrders(orders.slice().sort((a, b) => b.date.localeCompare(a.date)));
  return (
    <>
      <Metrics values={[
        ["Active SKUs", own.filter(product => product.status === "Active").length],
        ["Listings awaiting review", own.filter(product => product.status === "Pending review").length],
        ["Orders to fulfil", activity.filter(order => order.status === "Confirmed").length],
        ["Partner products in hampers", activity.filter(order => order.status !== "Cancelled")
          .flatMap(order => order.lines).reduce((sum, line) => sum + (line.hamper ? line.quantity : 0), 0)],
      ]} />
      <section className="workspace-card partner-activity">
        <header><h2>Your order activity</h2><span>{activity.length} orders</span></header>
        {activity.length ? activity.map(order => (
          <article className="activity-row" key={order.id}>
            <div>
              <strong>{order.id}</strong><small>{formatDate(order.date)}</small>
              <ul>{order.lines.map((line, index) => <li key={index}>{line.quantity} × {line.name}{line.hamper && ` · in ${line.hamper}`}</li>)}</ul>
            </div>
            <span className="listing-status live">{order.status}</span>
          </article>
        )) : <p className="workspace-empty">Orders containing your products will appear here.</p>}
      </section>
    </>
  );
}

function Analytics({ portal }: { portal: Portal }) {
  const { orders, quotes } = useStore();
  const [period, setPeriod] = useState("");
  const partner = portal === "collaborator";
  const partnerOrders = getCollaboratorOrders(orders);
  const dates = partner ? partnerOrders.map(order => order.date) : [...orders, ...quotes].map(record => record.date);
  const month = (date: string) => new Intl.DateTimeFormat("sv-SE", { year: "numeric", month: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(date));
  const periods = Array.from(new Set(dates.map(month))).sort().reverse();
  const inPeriod = (date: string) => !period || month(date) === period;
  const periodOrders = orders.filter(order => inPeriod(order.date));
  const confirmedOrders = periodOrders.filter(order => ["Confirmed", "Shipped", "Delivered"].includes(order.status));
  const orderItems = confirmedOrders.flatMap(order => order.items);
  const retail = orderItems.filter(item => item.type !== "hamper").reduce((sum, item) => sum + item.quantity * item.price, 0);
  const hampers = orderItems.filter(item => item.type === "hamper").reduce((sum, item) => sum + item.quantity * item.price, 0);
  const activity = partnerOrders.filter(order => inPeriod(order.date) && order.status !== "Cancelled");
  const fulfilment = activity.filter(order => ["Confirmed", "Shipped", "Delivered"].includes(order.status));
  const gross = fulfilment.flatMap(order => order.lines).reduce((sum, line) => sum + line.quantity * line.price, 0);
  const skuGross = new Map<string, number>();
  fulfilment.flatMap(order => order.lines).forEach(line => skuGross.set(line.name, (skuGross.get(line.name) ?? 0) + line.quantity * line.price));

  return (
    <>
      <div className="workspace-toolbar analytics-toolbar">
        <label>Reporting period<select value={period} onChange={event => setPeriod(event.target.value)}>
          <option value="">All activity</option>
          {periods.map(value => <option value={value} key={value}>{monthFormat.format(new Date(`${value}-01`))}</option>)}
        </select></label>
      </div>
      {partner ? <>
        <Metrics values={[
          ["Orders with your products", activity.length],
          ["Your items in confirmed hampers", fulfilment.flatMap(order => order.lines).reduce((sum, line) => sum + (line.hamper ? line.quantity : 0), 0)],
          ["Confirmed product sales", money(gross)],
          ["Estimated settlement", money(gross * (1 - commission / 100))],
        ]} />
        <Breakdown title="Confirmed sales by SKU" rows={Array.from(skuGross.entries()).sort((a, b) => b[1] - a[1])}
          description={`Settlement estimates deduct the ${commission}% demo commission from confirmed, shipped and delivered product sales.`} />
      </> : <>
        <Metrics values={[
          ["Confirmed sales", money(retail + hampers)],
          ["Orders", periodOrders.length],
          ["Hampers sold", orderItems.filter(item => item.type === "hamper").reduce((sum, item) => sum + item.quantity, 0)],
          ["Quote requests", quotes.filter(quote => inPeriod(quote.date)).length],
        ]} />
        <Breakdown title="Confirmed sales by channel" rows={[["Retail catalogue", retail], ["Gift hampers", hampers]]}
          description="Sales include confirmed, shipped and delivered orders. Amounts exclude shipping." />
      </>}
    </>
  );
}

function Breakdown({ title, description, rows }: { title: string; description: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(([, value]) => value));
  return (
    <section className="workspace-card analytics-breakdown">
      <header><h2>{title}</h2></header>
      <div className="analytics-body">
        <p>{description}</p>
        {rows.length ? rows.map(([label, value]) => (
          <div className="bar-row" key={label}>
            <div><span>{label}</span><strong>{money(value)}</strong></div>
            <div className="bar-track" aria-hidden="true"><span style={{ width: `${value / max * 100}%` }} /></div>
          </div>
        )) : <p>No confirmed sales in this period.</p>}
      </div>
    </section>
  );
}
