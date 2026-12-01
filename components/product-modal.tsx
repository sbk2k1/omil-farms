"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Product } from "@/lib/omil";
import { ProductDetails } from "./product-details";

export function ProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="product-dialog" aria-labelledby="quick-view-title" onClose={onClose}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="product-modal">
        <button className="close" type="button" aria-label="Close quick view" onClick={() => dialog.current?.close()}>×</button>
        <ProductDetails product={product} quick onAdd={() => dialog.current?.close()} />
        <Link className="quick-detail-link" href={`/catalogue/products/${product.id}`}>View full product details →</Link>
      </div>
    </dialog>
  );
}
