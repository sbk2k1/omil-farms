import type { Metadata } from "next";
import "./globals.css";
import "./catalogue-photos.css";
import "./workflows.css";
import { StoreProvider } from "@/components/store-provider";

export const metadata: Metadata = {
  title: "Omil Farms | The taste of Meghalaya",
  description: "Natural Meghalaya produce, artisanal hampers and corporate gifting."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><StoreProvider>{children}</StoreProvider></body></html>;
}
