"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { quoteInterests, type Quote } from "@/lib/omil";
import { SiteShell } from "./site-shell";
import { useStore } from "./store-provider";

export function TradePage({ interest, product }: { interest: number; product: string }) {
  const { ready, requestQuote } = useStore();
  const [quote, setQuote] = useState<Quote>();
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const interests = form.getAll("interests").map(String);
    if (!interests.length) {
      setError("Select at least one area of interest.");
      return;
    }
    setQuote(requestQuote({ customer: value("customer"), email: value("email"), company: value("company"),
      quantity: value("quantity"), notes: value("notes"), interests }));
  }

  return (
    <SiteShell>
      <main>
        <section className="trade-hero">
          <div><div className="eyebrow light">B2B · CORPORATE · EXPORT</div><h1>Good trade starts<br />at the <em>source.</em></h1>
            <p>Procure distinctive Meghalaya produce with a partner who knows every link in the chain.</p></div>
          <div className="trade-cards"><div><b>Domestic</b><span>Fresh pineapple<br />Bulk spices</span></div><div><b>Export</b><span>Canned pineapple<br />Bulk spices</span></div></div>
        </section>
        <section className="trade-content">
          <div className="trade-info">
            <h2>Trade with <em>Omil Farms.</em></h2>
            <div className="trade-points">
              <div><p><strong>Traceable origins</strong>Farmer-cluster sourcing across Meghalaya.</p></div>
              <div><p><strong>Trade-ready formats</strong>Bulk specs, sample packs and seasonal planning.</p></div>
              <div><p><strong>Documentation support</strong>FSSAI, APEDA and origin information on request.</p></div>
            </div>
          </div>
          <form className="rfq-form" onSubmit={submit}>
            {quote ? <div className="success" role="status"><b>Quote request saved.</b><p>Reference {quote.id}</p><Link href="/profile" className="workspace-link">View your account →</Link></div> : <>
              <h3>Request a quote</h3>
              <fieldset className="trade-interests">
                <legend>What are you looking for?</legend>
                <div className="interest-grid">{quoteInterests.map((item, index) => (
                  <label key={item}><input name="interests" type="checkbox" value={item} defaultChecked={index === (quoteInterests[interest] ? interest : 0)} /><span>{item}</span></label>
                ))}</div>
              </fieldset>
              <div className="form-row"><label>Your name<input name="customer" required placeholder="Full name" /></label><label>Work email<input name="email" required type="email" placeholder="you@company.com" /></label></div>
              <div className="form-row"><label>Company<input name="company" placeholder="Company name" /></label><label>Estimated quantity<input name="quantity" placeholder="e.g. 500 kg / 200 hampers" /></label></div>
              <label>Tell us a little more<textarea name="notes" defaultValue={product} placeholder="Products, destination, timeline…" /></label>
              {error && <p role="alert">{error}</p>}
              <button className="button primary" type="submit" disabled={!ready}>Save trade request →</button>
              <small>Demo requests are saved in this browser.</small>
            </>}
          </form>
        </section>
      </main>
    </SiteShell>
  );
}
