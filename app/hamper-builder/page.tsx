"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteShell } from "@/components/site-shell";
import { useStore } from "@/components/store-provider";
import demo from "@/data/demo.json";
import hampers from "@/data/hampers.json";
import { canBuy, money, newReference } from "@/lib/omil";

export default function HamperBuilder() {
  const [tierIndex, setTierIndex] = useState(1);
  const [slots, setSlots] = useState(5);
  const [chosen, setChosen] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [branded, setBranded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<"build" | "ready">("build");
  const [notice, setNotice] = useState("");
  const { add, publicProducts } = useStore();
  const eligible = publicProducts.filter(product => product.hamper && canBuy(product));
  const selected = chosen.map(id => eligible.find(product => product.id === id));
  const tier = demo.hamperTiers[tierIndex];
  const price = tier.cost + selected.reduce((sum, product) => sum + (product?.price ?? 0), 0);

  function addHamper() {
    const details = [`${chosen.length} pieces`];
    if (note.trim()) details.push(`Gift note: ${note.trim()}`);
    if (branded) details.push("Corporate branding requested");
    add({
      id: newReference("hamper"),
      name: `Custom ${tier.name} Hamper`,
      price,
      type: "hamper",
      contents: selected.flatMap(product => product ? [{
        productId: product.id, name: product.name, seller: product.seller, price: product.price,
      }] : []),
      detail: details.join(" · "),
    }, quantity);
    setNotice("Custom hamper added to your bag.");
  }

  return (
    <SiteShell>
      <main className="builder-page">
        <section className="builder-heading">
          <h1>Build a hamper<br /><em>with heart.</em></h1>
          <p>Choose the vessel, fill it with favourites, then make it personal.</p>
          <div className="builder-tabs">
            <button className={tab === "build" ? "active" : ""} onClick={() => { setTab("build"); setNotice(""); }}>Build your own</button>
            <button className={tab === "ready" ? "active" : ""} onClick={() => { setTab("ready"); setNotice(""); }}>Ready-to-gift hampers</button>
          </div>
          {notice && <p role="status">{notice} <Link className="text-link" href="/cart">View bag →</Link></p>}
        </section>
        {tab === "ready" ? (
          <div className="ready-grid">
            {hampers.map(hamper => (
              <article key={hamper.id} className="hamper-card">
                <img src={hamper.image} alt="" />
                <div><small>{hamper.type} HAMPER</small><h3>{hamper.name}</h3><p>{hamper.note}</p><strong>{money(hamper.price)}</strong>
                  <button onClick={() => {
                    add({ id: hamper.id, name: hamper.name, price: hamper.price, image: hamper.image, type: "hamper" });
                    setNotice(`${hamper.name} added to your bag.`);
                  }}>Add to bag</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <section className="builder-layout">
            <div className="builder-steps">
              <section>
                <span className="step-no">01</span>
                <div><h2>Hamper type</h2>
                  <div className="tier-options">{demo.hamperTiers.map((option, index) => (
                    <button onClick={() => setTierIndex(index)} aria-pressed={tierIndex === index} className={tierIndex === index ? "picked" : ""} key={option.name}>
                      <b>{option.name}</b><span>{option.description}</span><strong>+ {money(option.cost)}</strong>
                    </button>
                  ))}</div>
                </div>
              </section>
              <section>
                <span className="step-no">02</span>
                <div><h2>Hamper size</h2>
                  <div className="slot-options">{[2, 5, 10].map(count => (
                    <button onClick={() => { setSlots(count); setChosen(current => current.slice(0, count)); }}
                      aria-pressed={slots === count} className={slots === count ? "picked" : ""} key={count}>{count}<small>pieces</small></button>
                  ))}</div>
                </div>
              </section>
              <section>
                <span className="step-no">03</span>
                <div className="fill-section"><h2>Choose your products</h2>
                  <p className="slot-status">{chosen.length} of {slots} pieces selected</p>
                  <div className="mini-products">{eligible.map(product => (
                    <article key={product.id}>
                      <img src={product.image} alt="" loading="lazy" />
                      <div><b>{product.name}</b><small>{money(product.price)}</small></div>
                      <button aria-label={`Add ${product.name} to hamper`} disabled={chosen.length >= slots}
                        onClick={() => setChosen(current => current.length < slots ? [...current, product.id] : current)}>+</button>
                    </article>
                  ))}</div>
                </div>
              </section>
              <section>
                <span className="step-no">04</span>
                <div><h2>Make it personal</h2>
                  <textarea aria-label="Gift note" value={note} onChange={event => setNote(event.target.value)} placeholder="Add a gift note (optional)" />
                  <div className="personalize">
                    <span>Quantity</span>
                    <button aria-label="Decrease hamper quantity" disabled={quantity <= 1} onClick={() => setQuantity(current => Math.max(1, current - 1))}>−</button>
                    <b>{quantity}</b>
                    <button aria-label="Increase hamper quantity" onClick={() => setQuantity(current => current + 1)}>+</button>
                    <label><input type="checkbox" checked={branded} onChange={event => setBranded(event.target.checked)} /> Request corporate branding</label>
                  </div>
                </div>
              </section>
            </div>
            <aside className="hamper-summary">
              <div className="summary-top"><small>YOUR HAMPER</small><h3>{tier.name} collection</h3><p>{slots} pieces · {chosen.length} selected</p></div>
              <div className="summary-slots">{Array.from({ length: slots }, (_, index) => {
                const product = selected[index];
                return (
                  <div key={index} className={product ? "filled" : ""}>
                    {product && <img src={product.image} alt="" />}
                    <span>{product?.name ?? (chosen[index] ? "Item unavailable" : "Choose a product")}{product && <b>{money(product.price)}</b>}</span>
                    {chosen[index] && <button aria-label={`Remove ${product?.name ?? "unavailable item"}`}
                      onClick={() => setChosen(current => current.filter((_, position) => position !== index))}>×</button>}
                  </div>
                );
              })}</div>
              <div className="summary-total"><span>Packaging per hamper</span><b>{money(tier.cost)}</b><span>Estimated total</span><strong>{money(price * quantity)}</strong></div>
              <button disabled={!chosen.length || selected.some(product => !product)} className="button primary" onClick={addHamper}>Add hamper to bag →</button>
              <Link className="quote-button" href="/bulk-export?interest=3">Request corporate quote</Link>
            </aside>
          </section>
        )}
      </main>
    </SiteShell>
  );
}
