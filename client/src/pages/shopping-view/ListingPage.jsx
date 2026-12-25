import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { sortOptions } from "@/config";
import ProductFilter from "@/components/shopping-view/ProductFilter";
import ShopingProductTile from "@/components/shopping-view/ShopingProductTile";
import { fetchAllFilteredProducts } from "@/store/shop/products-slice";

export default function ListingPage() {
  const dispatch = useDispatch();
  const { productList, isLoading, error } = useSelector(state => state.shopProducts);
  const [params, setParams] = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const sort = params.get("sort") || sortOptions[0].value;
  const filters = useMemo(() => ({
    categories: (params.get("categories") || params.get("category") || "").split(",").filter(Boolean),
    brands: (params.get("brands") || "").split(",").filter(Boolean),
  }), [params]);

  function handleFilter(key, option) {
    const selected = new Set(filters[key]);
    if (selected.has(option)) selected.delete(option);
    else selected.add(option);
    const next = new URLSearchParams(params);
    if (key === "categories") next.delete("category");
    if (selected.size) next.set(key, [...selected].join(","));
    else next.delete(key);
    setParams(next);
  }

  useEffect(() => {
    dispatch(fetchAllFilteredProducts({ filterParams: filters, sortParams: sort }));
  }, [dispatch, filters, sort]);

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-8 lg:px-10">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <h1 className="font-serif text-4xl tracking-tight md:text-5xl">All products
          <span className="ml-3 align-middle font-sans text-sm tracking-normal text-stone-500">{productList.length} items</span>
        </h1>
        <button className="flex items-center gap-2 text-sm md:hidden" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <SlidersHorizontal size={16} /> Filters
        </button>
        <select className="rounded-full border bg-white px-4 py-2 text-sm" aria-label="Sort products"
          value={sort} onChange={event => setParams({ ...Object.fromEntries(params), sort: event.target.value })}>
          {sortOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>
      <div className="grid items-start gap-8 md:grid-cols-[200px_minmax(0,1fr)]">
        <aside className={expanded ? "block" : "hidden md:block"}>
          <ProductFilter filters={filters} handleFilter={handleFilter} />
        </aside>
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-3 xl:grid-cols-4">
          {productList.map(product => <ShopingProductTile key={product._id} product={product} />)}
          {!productList.length && <div className="col-span-full py-16 text-center">
            {isLoading ? "Loading products…" : error || "No products match these filters."}
            {error ? (
              <button className="mx-auto mt-3 block underline" onClick={() => dispatch(
                fetchAllFilteredProducts({ filterParams: filters, sortParams: sort })
              )}>Retry</button>
            ) : !isLoading && (
              <button className="mx-auto mt-3 block underline" onClick={() => setParams({})}>View all products</button>
            )}
          </div>}
        </div>
      </div>
    </div>
  );
}
