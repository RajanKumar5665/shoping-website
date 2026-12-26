import { useEffect } from "react";
import { Search } from "lucide-react";
import { categoryOptionsMap } from "@/config";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getSearchResults, resetSearchResults } from "@/store/shop/search-slice";
import CatalogGrid from "@/components/shopping-view/CatalogGrid";

export default function SearchProducts() {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("keyword") || "";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { searchResults, isLoading, error, query } = useSelector(state => state.shopSearch);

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
    <div className="shop-shell px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="store-enter mx-auto mb-9 max-w-2xl text-center">
          <h1 className="mb-6 font-serif text-4xl tracking-tight text-[#421423] md:text-5xl">Search the collection</h1>
          <div className="relative">
            <Search className="absolute left-5 top-4 text-[#855063]" />
            <input type="search" aria-label="Search products" className="w-full rounded-full border bg-white py-4 pl-14 pr-4 shadow-sm outline-[#855063]"
              value={keyword} placeholder="Product, brand or category"
              onChange={event => setParams({ keyword: event.target.value }, { replace: true })} />
          </div>
        </div>
        {keyword.trim() ? <CatalogGrid products={searchResults} loading={isLoading || query !== keyword.trim()}
          error={error} retry={() => dispatch(getSearchResults(keyword.trim()))}
          empty="No matches. Try another search." reset={() => navigate("/shop/listing")} /> :
          <nav className="flex flex-wrap justify-center gap-2" aria-label="Browse categories">
            {Object.entries(categoryOptionsMap).map(([id, label]) =>
              <Link key={id} className="rounded-full border bg-white px-5 py-2 text-sm hover:bg-rose-50" to={"/shop/listing?categories=" + id}>{label}</Link>)}
          </nav>}
      </div>
    </div>
  );
}
