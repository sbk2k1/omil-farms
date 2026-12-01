"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./store-provider";

const views = [
  ["Customer", "/"],
  ["Collaborator", "/collaborator"],
  ["Omil Admin", "/admin"],
] as const;

const customerNav = [
  ["Shop", "/catalogue"],
  ["Build a Hamper", "/hamper-builder"],
  ["Bulk & Export", "/bulk-export"],
  ["Our Story", "/about"],
];

const brandLogo = "/images/omil-farms-logo.webp";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { cartCount } = useStore();
  const path = usePathname();
  const home = path.startsWith("/admin") ? "/admin" : path.startsWith("/collaborator") ? "/collaborator" : "/";
  const customer = home === "/";
  const nav = customer ? customerNav : [
    ["Overview", home],
    ["Manage catalogue", `${home}/catalogue`],
    ["Analytics", `${home}/analytics`],
  ];

  return (
    <>
      <div className="demo-bar">
        <span>Previewing as</span>
        <nav className="role-switch" aria-label="Demo views">
          {views.map(([label, href]) => (
            <Link key={href} href={href} className={home === href ? "selected" : ""} aria-current={home === href ? "true" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <span className="demo-note">Demo mode · no login required</span>
      </div>
      <header className="site-header">
        <Link className="brand" href={home}>
          <img src={brandLogo} alt="Omil Farms" width={663} height={252} />
        </Link>
        <nav aria-label={customer ? "Storefront" : "Portal"}>
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className={path === href || (href === "/catalogue" && path.startsWith("/catalogue/")) ? "active" : ""}>
              {label}
            </Link>
          ))}
        </nav>
        {customer && (
          <div className="header-actions">
            <Link href="/profile" className="account-link">Account</Link>
            <Link href="/cart" className="cart-link">Bag <b>{cartCount}</b></Link>
          </div>
        )}
      </header>
      {children}
      <footer>
        <div className="footer-logo">
          <img src={brandLogo} alt="Omil Farms, O.H.R., established 2020" width={663} height={252} />
          <small>THE TASTE OF MEGHALAYA</small>
        </div>
        <p>Natural produce from farmer clusters across Meghalaya, thoughtfully shared with the world.</p>
        <div><Link href="/about">Our story</Link><Link href="/bulk-export">Trade with us</Link><Link href="/hamper-builder">Gift well</Link></div>
        <small>© 2026 Omil Farms · Shillong, Meghalaya</small>
      </footer>
    </>
  );
}
