import ShopingProductTile from "./ShopingProductTile";
import { PackageOpen } from "lucide-react";

export default function CatalogGrid({ products, loading, error, retry, reset, compact, empty }) {
  return (
    <div aria-busy={loading} className={"grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4 " + (compact ? "lg:grid-cols-3" : "md:grid-cols-3")}>
      {loading ? Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="motion-safe:animate-pulse">
          <div className="aspect-[4/5] rounded-2xl bg-stone-200" />
          <div className="my-3 h-4 w-2/3 rounded bg-stone-200" />
          <div className="h-3 w-1/3 rounded bg-stone-200" />
        </div>
      )) : products.length ? products.map((product, index) => (
        <ShopingProductTile key={product._id} product={product} index={index} />
      )) : (
        <div role="status" className="col-span-full rounded-2xl border border-dashed bg-white/60 px-4 py-14 text-center">
          <PackageOpen className="mx-auto mb-3 text-[#855063]" size={34} strokeWidth={1.25} />
          <p className="font-serif text-2xl">{error || empty || "No products available yet."}</p>
          {error ? <button className="shop-action mt-5" onClick={retry}>Try again</button> :
            reset && <button className="shop-action mt-5" onClick={reset}>View all products</button>}
        </div>
      )}
    </div>
  );
}
