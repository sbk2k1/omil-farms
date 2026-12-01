import { TradePage } from "@/components/trade-page";

export default function BulkExport({ searchParams }: { searchParams: { interest?: string; product?: string } }) {
  const interest = typeof searchParams.interest === "string" ? Number(searchParams.interest) : 0;
  return <TradePage key={`${interest}-${searchParams.product ?? ""}`} interest={interest}
    product={typeof searchParams.product === "string" ? searchParams.product : ""} />;
}
