"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import demo from "@/data/demo.json";
import {
  canManage, collaboratorAccount, listingStatuses, money, newReference, omilSeller, placeholderImage,
  stockOptions, type Portal, type Product,
} from "@/lib/omil";
import { useStore } from "./store-provider";

export function CatalogueManager({ portal }: { portal: Portal }) {
  const { products, ready, saveProduct, deleteProduct } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const owned = products.filter(product => canManage(portal, product));
  const shown = owned.filter(product => {
    const matches = [product.name, product.category, product.seller].some(field => field.toLowerCase().includes(query.trim().toLowerCase()));
    return matches && (!status || product.status === status);
  });

  return (
    <>
      <div className="workspace-toolbar">
        <label>Search catalogue<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Product, category or seller" /></label>
        <label>Listing status<select value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          {listingStatuses.map(value => <option key={value}>{value}</option>)}
        </select></label>
        <button className="button primary" type="button" disabled={!ready} onClick={() => { setNotice(""); setEditing("new"); }}>+ Add product</button>
      </div>
      {notice && <p className="save-notice" role="status">{notice}</p>}
      {editing && (
        <ProductEditor
          key={editing === "new" ? "new" : editing.id}
          product={editing === "new" ? undefined : editing}
          portal={portal}
          categories={Array.from(new Set(products.map(product => product.category))).sort()}
          onCancel={() => setEditing(null)}
          onSave={product => {
            saveProduct(portal, product, editing === "new");
            setNotice(portal === "collaborator" && product.status !== "Active" ? `${product.name} submitted for Omil review.` : `${product.name} saved.`);
            setEditing(null);
          }}
          onDelete={portal === "admin" && editing !== "new" ? () => {
            if (window.confirm(`Delete ${editing.name} from the catalogue?`)) {
              deleteProduct(editing.id);
              setNotice(`${editing.name} deleted.`);
              setEditing(null);
            }
          } : undefined}
        />
      )}
      <section className="workspace-card" aria-label="Catalogue listings">
        <header><h2>Catalogue listings</h2><span>{shown.length} {shown.length === 1 ? "SKU" : "SKUs"}</span></header>
        {shown.length ? (
          <div className="catalogue-list">
            <div className="listing-row listing-heading" aria-hidden="true"><span>Product</span><span>Listing</span><span>Stock</span><span>Price from</span><span>Action</span></div>
            {shown.map(product => (
              <article className="listing-row" key={product.id}>
                <div className="listing-product">
                  <img src={product.image} alt="" loading="lazy" />
                  <div><strong>{product.name}</strong><small>{product.category} · {product.seller}</small></div>
                </div>
                <span className={`listing-status ${product.status === "Active" ? "live" : "review"}`}>{product.status}</span>
                <span>{product.stock}</span>
                <strong>{product.trade ? "RFQ" : product.stock === "By inquiry" ? "On inquiry" : money(product.price)}</strong>
                <button className="workspace-link" type="button" disabled={!ready} aria-label={`Edit ${product.name}`}
                  onClick={() => { setNotice(""); setEditing(product); }}>Edit</button>
              </article>
            ))}
          </div>
        ) : <p className="workspace-empty">No products match these filters.</p>}
      </section>
    </>
  );
}

function ProductEditor({ product, portal, categories, onSave, onCancel, onDelete }: {
  product?: Product;
  portal: Portal;
  categories: string[];
  onSave: (product: Product) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [packs, setPacks] = useState(product && !product.trade && product.packs.length
    ? product.packs.map(([size, price]) => ({ size, price: String(price) }))
    : [{ size: "", price: "" }]);
  const [trade, setTrade] = useState<Product["trade"]>(product?.trade);
  const [stock, setStock] = useState<Product["stock"]>(product?.trade ? "In stock" : product?.stock ?? "In stock");
  const [error, setError] = useState("");
  const editor = useRef<HTMLElement>(null);
  const admin = portal === "admin";
  const hasPackPrices = !trade && stock !== "By inquiry";

  useEffect(() => {
    editor.current?.scrollIntoView({ block: "start" });
    editor.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [product]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const variants: Product["packs"] = hasPackPrices ? packs.map(pack => [pack.size.trim(), Number(pack.price)]) : [];
    if (!value("name") || !value("category") || !value("origin") || !value("description")) {
      setError("Enter a product name, category, origin and origin story.");
      return;
    }
    if (hasPackPrices && (variants.some(([size, price]) => !size || !Number.isFinite(price) || price <= 0)
      || new Set(variants.map(([size]) => size.toLowerCase())).size !== variants.length)) {
      setError("Enter a unique pack size and a positive price for each variant.");
      return;
    }
    const image = value("image");
    if (image && !/^\/(?!\/)|^https:\/\/[^\s]+$/i.test(image)) {
      setError("Enter a local image path or an HTTPS image URL.");
      return;
    }

    onSave({
      id: product?.id ?? newReference("sku").toLowerCase(),
      name: value("name"), category: value("category"), origin: value("origin"),
      description: value("description"), uses: value("uses"), shelfLife: value("shelfLife"),
      price: hasPackPrices ? Math.min(...variants.map(([, price]) => price)) : 0,
      packs: variants, trade,
      stock: trade ? "By inquiry" : stock,
      status: admin ? value("status") as Product["status"] : product?.status ?? "Pending review",
      seller: admin ? value("seller") : collaboratorAccount,
      image: image || placeholderImage,
      badges: value("badges").split(",").map(badge => badge.trim()).filter(Boolean),
      hamper: hasPackPrices && form.has("hamper"),
    });
  }

  return (
    <section ref={editor} className="workspace-card sku-editor">
      <header><h2>{product ? `Edit ${product.name}` : "Add product"}</h2><button className="workspace-link" type="button" onClick={onCancel}>Cancel</button></header>
      <form onSubmit={submit}>
        <div className="editor-grid">
          <label>Product name<input name="name" defaultValue={product?.name} required /></label>
          <label>Category<input name="category" list="product-categories" defaultValue={product?.category} required />
            <datalist id="product-categories">{categories.map(category => <option key={category} value={category} />)}</datalist>
          </label>
          <label>Origin<input name="origin" defaultValue={product?.origin} required /></label>
          <label>Image path or URL<input name="image" defaultValue={product?.image} placeholder="/images/catalogue/…" /></label>
          <label>Shelf life<input name="shelfLife" defaultValue={product?.shelfLife} /></label>
          <label>Suggested uses<input name="uses" defaultValue={product?.uses} /></label>
          <label>Trade availability<select value={trade ?? ""} onChange={event => setTrade((event.target.value || undefined) as Product["trade"])}><option value="">Retail</option><option value="domestic">Domestic inquiry</option><option value="export">Export inquiry</option></select></label>
          <label>Stock<select value={stock} onChange={event => setStock(event.target.value as Product["stock"])} disabled={Boolean(trade)}>
            {stockOptions.map(option => <option key={option}>{option}</option>)}
          </select></label>
          {admin && <>
            <label>Seller<select name="seller" defaultValue={product?.seller ?? omilSeller}>
              <option>{omilSeller}</option>{demo.partners.map(partner => <option key={partner.name}>{partner.name}</option>)}
            </select></label>
            <label>Listing status<select name="status" defaultValue={product?.status ?? "Active"}>{listingStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
          </>}
          <label className="editor-full">Origin story<textarea name="description" rows={3} defaultValue={product?.description} required /></label>
          <label className="editor-full">Badges (separated by commas)<input name="badges" defaultValue={product?.badges.join(", ")} /></label>
        </div>
        {hasPackPrices && (
          <fieldset className="editor-packs">
            <legend>Pack variants</legend>
            {packs.map((pack, index) => (
              <div className="editor-pack" key={index}>
                <label>Size<input value={pack.size} required placeholder="100g" onChange={event => setPacks(current => current.map((row, i) => i === index ? { ...row, size: event.target.value } : row))} /></label>
                <label>Price (₹)<input type="number" min="0.01" step="0.01" value={pack.price} required onChange={event => setPacks(current => current.map((row, i) => i === index ? { ...row, price: event.target.value } : row))} /></label>
                <button type="button" className="workspace-link" disabled={packs.length === 1} aria-label={`Remove pack ${index + 1}`} onClick={() => setPacks(current => current.filter((_, i) => i !== index))}>Remove</button>
              </div>
            ))}
            <button type="button" className="workspace-link" onClick={() => setPacks(current => [...current, { size: "", price: "" }])}>+ Add pack size</button>
          </fieldset>
        )}
        <label className="editor-check"><input type="checkbox" name="hamper" defaultChecked={product?.hamper} disabled={!hasPackPrices} /> Eligible for custom hampers</label>
        {error && <p role="alert">{error}</p>}
        <div className="action-group">
          <button className="button primary" type="submit">{!admin && product?.status !== "Active" ? "Submit for review" : "Save product"}</button>
          {product?.status === "Active" && <Link className="button outline" href={`/catalogue/products/${product.id}`}>View listing</Link>}
          {onDelete && <button type="button" className="workspace-link danger" onClick={onDelete}>Delete product</button>}
        </div>
      </form>
    </section>
  );
}
