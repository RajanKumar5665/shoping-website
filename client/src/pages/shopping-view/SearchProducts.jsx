import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getSearchResults, resetSearchResults } from "@/store/shop/search-slice";
import ShoppingProductTile from "@/components/shopping-view/ShopingProductTile";

export default function SearchProducts() {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("keyword") || "";
  const dispatch = useDispatch();
  const { searchResults, isLoading } = useSelector(state => state.shopSearch);

  useEffect(() => {
    if (!keyword.trim()) {
      dispatch(resetSearchResults());
      return;
    }
    let request;
    const timer = setTimeout(() => {
      request = dispatch(getSearchResults(keyword.trim()));
    }, 350);
    return () => {
      clearTimeout(timer);
      request?.abort();
    };
  }, [keyword, dispatch]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 font-serif text-4xl">Search the collection</h1>
      <input type="search" aria-label="Search products" className="mb-8 w-full rounded-full border bg-stone-50 px-6 py-4"
        value={keyword} placeholder="Search products, brands or categories"
        onChange={event => setParams({ keyword: event.target.value }, { replace: true })} />
      {keyword.trim() && !searchResults.length && (isLoading ? "Searching…" : "No products found.")}
      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {searchResults.map(item => <ShoppingProductTile key={item._id} product={item} />)}
      </div>
    </div>
  );
}
