"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteShell } from "@/components/site-shell";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store-provider";
import { collections, omilSeller, type Product } from "@/lib/omil";
import styles from "./catalogue.module.css";

type SpecialFilter = "gi" | "rare" | "hamper";
type SortOption = "featured" | "price-low" | "price-high" | "name";

const featuredProductId = "patterned-khasi-shawl";
const specialFinds: { id: SpecialFilter; label: string; matches: (product: Product) => boolean }[] = [
  { id: "gi", label: "GI Tagged", matches: product => product.badges.some(badge => /gi tag/i.test(badge)) },
  { id: "rare", label: "Rare NE Spice", matches: product => product.badges.some(badge => /rare ne spice/i.test(badge)) },
  { id: "hamper", label: "Hamper eligible", matches: product => product.hamper },
];

export function CatalogueView({ collection }: { collection?: keyof typeof collections }) {
  const { publicProducts } = useStore();
  const group = collection ? collections[collection] : undefined;
  const products = group ? publicProducts.filter(product => group.categories.includes(product.category)) : publicProducts;
  const [category, setCategory] = useState("All");
  const [seller, setSeller] = useState("All");
  const [specials, setSpecials] = useState<SpecialFilter[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");

  const categories = ["All", ...Array.from(new Set(products.map(product => product.category)))];
  const hasFilters = category !== "All" || seller !== "All" || specials.length > 0 || search.length > 0 || sort !== "featured";

  const list = (() => {
    const query = search.trim().toLowerCase();
    const filtered = products.filter(product => {
      const searchable = [product.name, product.category, product.origin, product.seller, ...product.badges].join(" ").toLowerCase();
      const matchesCategory = category === "All" || product.category === category;
      const matchesSeller = seller === "All" || (seller === omilSeller ? product.seller === omilSeller : product.seller !== omilSeller);
      const matchesSpecials = specials.every(id => specialFinds.find(filter => filter.id === id)?.matches(product));

      return matchesCategory && matchesSeller && matchesSpecials && (!query || searchable.includes(query));
    });

    return [...filtered].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "price-low") return (a.price || Number.MAX_SAFE_INTEGER) - (b.price || Number.MAX_SAFE_INTEGER);
      if (sort === "price-high") return (b.price || -1) - (a.price || -1);
      return Number(b.id === featuredProductId) - Number(a.id === featuredProductId);
    });
  })();

  const toggleSpecial = (id: SpecialFilter) => {
    setSpecials(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  };

  const clearFilters = () => {
    setCategory("All");
    setSeller("All");
    setSpecials([]);
    setSearch("");
    setSort("featured");
  };

  return (
    <SiteShell>
      <main className={`${styles.cataloguePage} catalogue-page`}>
        <section className="catalogue-hero">
          <div className="catalogue-hero-copy">
            <div className="eyebrow light">THE PANTRY OF MEGHALAYA</div>
            <h1>{group ? group.title : <>Find your next<br /><em>favourite flavour.</em></>}</h1>
            <p>{collection === "spices" ? "Whole and powdered spices from Meghalaya’s farmer clusters."
              : collection === "honey" ? "Wild forest and floral honeys from across Meghalaya."
              : "Distinctive produce with a real sense of place, gathered from farmer clusters and makers across the hills."}</p>
          </div>
          {!group && <div className="catalogue-hero-note" aria-hidden="true"><span>30+</span><small>HILL-BORN<br />DISCOVERIES</small></div>}
          <div className="catalogue-hero-image" aria-hidden="true" />
        </section>

        <div className="origin-strip" aria-label="Omil Farms values">
          <span>ROOTED IN MEGHALAYA</span><i>✦</i><span>SMALL-BATCH &amp; TRACEABLE</span><i>✦</i><span>GROWN WITH CARE</span>
        </div>

        <nav className="collection-links" aria-label="Shop collections">
          <Link href="/catalogue" aria-current={!collection ? "page" : undefined}>All produce</Link>
          <Link href="/catalogue/spices" aria-current={collection === "spices" ? "page" : undefined}>Spices</Link>
          <Link href="/catalogue/honey" aria-current={collection === "honey" ? "page" : undefined}>Honey</Link>
        </nav>

        <section className="catalogue-intro">
          <div><div className="eyebrow">SHOP THE COLLECTION</div><h2>Good things, <em>closer to source.</em></h2></div>
          <p>Filter by provenance, producer and pantry mood. Every selection begins in Meghalaya.</p>
        </section>

        <div className="catalogue-tools">
          <label className="search"><span aria-hidden="true">⌕</span><input aria-label="Search the collection" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search ingredients, places & makers" /></label>
          <span aria-live="polite">{list.length} {list.length === 1 ? "discovery" : "discoveries"}</span>
          <label className="sort-select"><span>Sort</span><select aria-label="Sort products" value={sort} onChange={event => setSort(event.target.value as SortOption)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A–Z</option></select></label>
        </div>

        <section className="catalogue-layout">
          <aside className="filters" aria-label="Product filters">
            <div className="filter-heading"><b>Filter by</b>{hasFilters && <button className="clear-filters" onClick={clearFilters}>Clear all</button>}</div>

            <fieldset><legend>Category</legend>{categories.map(item => <button key={item} className={category === item ? "on" : ""} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}<span>{item === "All" ? products.length : products.filter(product => product.category === item).length}</span></button>)}</fieldset>
            <fieldset><legend>Seller</legend>{["All", "Omil Farms", "Collaborators"].map(item => <button key={item} className={seller === item ? "on" : ""} aria-pressed={seller === item} onClick={() => setSeller(item)}>{item}</button>)}</fieldset>
            <fieldset><legend>Special finds</legend>{specialFinds.map(filter => <button key={filter.id} className={specials.includes(filter.id) ? "on" : ""} aria-pressed={specials.includes(filter.id)} onClick={() => toggleSpecial(filter.id)}><span className="filter-check">{specials.includes(filter.id) ? "✓" : ""}</span>{filter.label}</button>)}</fieldset>
          </aside>

          <div className="catalogue-results">
            {specials.length > 0 && <div className="active-filters">{specials.map(id => <button key={id} onClick={() => toggleSpecial(id)}>{specialFinds.find(filter => filter.id === id)?.label} <span>×</span></button>)}</div>}
            {list.length ? <div className="product-grid catalogue-grid">{list.map(product => <ProductCard product={product} key={product.id} />)}</div> : <div className="catalogue-empty"><span>✦</span><h3>No discoveries match just yet.</h3><p>Try a broader search or clear a filter to keep exploring.</p><button className="button primary" onClick={clearFilters}>Clear filters</button></div>}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
