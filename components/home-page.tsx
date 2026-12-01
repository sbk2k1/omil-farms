"use client";

import Link from "next/link";
import { ProductCard } from "./product-card";
import { RootBridge } from "./root-bridge";
import { useStore } from "./store-provider";

const featuredProductIds = ["lakadong-turmeric", "latte-mix", "patterned-khasi-shawl"];

export function HomePage() {
  const { publicProducts } = useStore();
  const honeys = publicProducts.filter(product => product.category === "Honey");
  const honeyPhoto = honeys.find(product => product.id === "wild-honey") ?? honeys[0];
  const featuredProducts = featuredProductIds.flatMap(id => {
    const product = publicProducts.find(item => item.id === id);
    return product ? [product] : [];
  });

  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow light">GROWN SLOWLY · SHARED THOUGHTFULLY</div>
          <h1>The living taste<br />of <em>Meghalaya.</em></h1>
          <p>Forest and floral honeys, golden Lakadong turmeric, a warming latte mix and a patterned Eri silk shawl from the hills.</p>
          <div className="hero-actions">
            <a href="#featured" className="button primary">Shop the favourites</a>
            <Link href="/hamper-builder" className="button ghost">Build a gift hamper <span aria-hidden="true">→</span></Link>
          </div>
          <div className="hero-proof"><b>2020</b><span>Founded in<br />Shillong</span><b>30+</b><span>Regional<br />discoveries</span></div>
        </div>
        <figure className="hero-landscape">
          <img src="/images/living-root-bridge.jpg" alt="A living root bridge crosses a forest stream in Meghalaya" fetchPriority="high" />
          <div className="hero-bridge-mark" aria-hidden="true"><RootBridge /></div>
          <figcaption>Living Root Bridge <span>Meghalaya, India</span></figcaption>
        </figure>
      </section>

      <div className="marquee bridge-marquee">
        <span className="bridge-marquee-details"><span>FARMER CLUSTER SOURCED</span><RootBridge /><span>ARTISANALLY CURATED</span></span>
        <RootBridge />
        <span>ROOTED IN MEGHALAYA</span><RootBridge />
        <span className="bridge-marquee-details">MADE FOR GIFTING</span>
      </div>

      <section id="featured" className="home-featured" aria-labelledby="featured-title">
        <header className="section intro">
          <div><div className="eyebrow">THE OMIL EDIT</div><h2 id="featured-title">Favourites from <em>the hills.</em></h2></div>
        </header>
        <div className="product-grid featured">
          {honeyPhoto && (
            <Link href="/catalogue/honey" className="product-card honey-collection-card">
              <div className="product-image"><img src={honeyPhoto.image} alt="" loading="lazy" /></div>
              <div className="product-info">
                <small>Honey collection</small>
                <h3>Meghalaya Honey</h3>
                <p>{honeys.map(product => product.name).join(" · ")}</p>
                <strong>Explore honeys <span aria-hidden="true">→</span></strong>
              </div>
            </Link>
          )}
          {featuredProducts.map(product => <ProductCard product={product} key={product.id} />)}
        </div>
        <div className="section-link"><Link href="/catalogue">Explore the full collection <span aria-hidden="true">→</span></Link></div>
      </section>

      <section className="gift-callout"><div className="gift-photo"><img src="/images/catalogue/premium-hamper.jpeg" alt="Omil Farms artisanal gift hamper"/></div><div className="gift-copy"><div className="eyebrow">FOR THE THOUGHTFUL GIVER</div><h2>A gift from<br/><em>somewhere real.</em></h2><p>Compose a hamper that brings together Omil’s heritage ingredients and the work of our local collaborators.</p><Link className="text-link" href="/hamper-builder">Start building your hamper <span>↗</span></Link></div><div className="gift-tag">MADE<br/>TO BE<br/>REMEMBERED</div></section>
      <section className="clusters"><div className="cluster-copy"><div className="eyebrow">CLOSER TO THE SOURCE</div><h2>From our hills<br/>to your table.</h2><p>We work directly with farmer clusters in West Jaintia, Ri-Bhoi, Garo Hills and beyond—paying attention to flavour, season and provenance.</p><Link href="/about" className="text-link">Meet our farmer clusters <span>→</span></Link></div><div className="cluster-map"><div className="map-line one"/><div className="map-line two"/><span className="pin p1">LAKADONG<br/><small>Turmeric</small></span><span className="pin p2">RI-BHOI<br/><small>Pineapple</small></span><span className="pin p3">GARO HILLS<br/><small>Sticky rice</small></span><b>MEGHALAYA</b></div></section>
      <section className="trade-banner"><div><div className="eyebrow light">FOR BUYERS & PARTNERS</div><h2>Beyond the pantry.</h2><p>Bulk spices, fresh pineapple for domestic trade, and export-ready canned pineapple from Shillong.</p></div><Link href="/bulk-export" className="button cream">Explore trade & export <span>→</span></Link></section>
    </main>
  );
}
