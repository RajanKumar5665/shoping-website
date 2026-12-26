import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { sortOptions, FilterOptions, categoryOptionsMap } from "@/config";
import ProductFilter from "@/components/shopping-view/ProductFilter";
import CatalogGrid from "@/components/shopping-view/CatalogGrid";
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

  const active = Object.entries(filters).flatMap(([key, values]) =>
    values.map(id => ({ key, id, label: FilterOptions[key].find(item => item.id === id)?.label || id }))
  );
  const clear = () => setParams({ sort });
  const heading = filters.categories.length === 1 && categoryOptionsMap[filters.categories[0]];

  return (
    <div className="shop-shell">
      <div className="mx-auto max-w-[1500px] px-4 py-7 lg:px-10">
        <div className="store-enter mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="w-full md:w-auto">
            <p className="shop-kicker mb-2">Collection</p>
            <h1 className="font-serif text-4xl tracking-tight text-[#421423] md:text-5xl">{heading || "All products"}
              {!isLoading && !error && <span className="ml-3 align-middle font-sans text-sm tracking-normal text-stone-500">{productList.length} {productList.length === 1 ? "item" : "items"}</span>}
            </h1>
          </div>
          <button className="shop-action px-4 md:hidden" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            <SlidersHorizontal size={16} /> Filters {active.length || ""}
          </button>
          <select className="min-w-0 max-w-[57%] rounded-full border bg-white px-3 py-3 text-sm" aria-label="Sort products"
            value={sort} onChange={event => setParams({ ...Object.fromEntries(params), sort: event.target.value })}>
            {sortOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        {active.length > 0 && <div className="mb-5 flex flex-wrap items-center gap-2">
          {active.map(({key, id, label}) => (
            <button key={key + id} aria-label={"Remove " + label} className="flex items-center gap-2 rounded-full bg-[#f0e1e3] px-4 py-2 text-sm text-[#52172a] hover:bg-rose-200" onClick={() => handleFilter(key, id)}>
              {label}<X size={14} />
            </button>
          ))}
          <button onClick={clear} className="px-2 text-sm underline underline-offset-4">Clear all</button>
        </div>}
        <div className="grid items-start gap-5 md:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[225px_minmax(0,1fr)]">
          <aside className={expanded ? "block" : "hidden md:block"}>
            <ProductFilter filters={filters} handleFilter={handleFilter} />
            <button className="shop-action mt-3 w-full md:hidden" onClick={() => setExpanded(false)}>Show results</button>
          </aside>
          <CatalogGrid compact products={productList} loading={isLoading} error={error}
            empty={active.length ? "No products match these filters." : undefined}
            reset={active.length ? clear : undefined}
            retry={() => dispatch(fetchAllFilteredProducts({ filterParams: filters, sortParams: sort }))} />
        </div>
      </div>
    </div>
  );
}
