import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import apiClient from "@/lib/apiClient";
import ProductDetails from "@/components/shopping-view/ProductDetails";

function ProductView({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const request = new AbortController();
    apiClient.get("/api/shop/get-products/" + encodeURIComponent(id), {signal:request.signal})
      .then(({data}) => {
        if (data?.data?._id) setProduct(data.data);
        else setError("This product is unavailable.");
      }).catch(err => {
        if (!request.signal.aborted) setError(err.response?.status === 404 ? "This product is unavailable." : "We couldn’t load this product.");
      });
    return () => request.abort();
  }, [id, attempt]);
  return <div className="shop-shell px-4 pb-14">
    <div className="mx-auto max-w-6xl">
      <nav aria-label="Breadcrumb" className="flex gap-2 py-5 text-sm text-stone-600"><Link className="underline" to="/shop/listing">Collection</Link><span>/</span><span className="truncate">{product?.title || "Product"}</span></nav>
      {product ? <ProductDetails productDetails={product}/> : error ? <section className="shop-panel" role="status"><h1 className="font-serif text-2xl">{error}</h1><button className="shop-action mt-4" onClick={()=>{setError("");setAttempt(n=>n+1);}}>Try again</button></section> :
        <div role="status" className="grid min-h-[55vh] gap-6 rounded-3xl bg-white p-6 md:grid-cols-2"><span className="sr-only">Loading product</span><div className="skeleton-surface rounded-2xl"/><div className="space-y-4 py-8">{["w-1/3","w-4/5","w-1/2"].map(w=><div key={w} className={"skeleton-surface h-5 rounded "+w}/>)}</div></div>}
    </div>
  </div>;
}

export default function ProductPage() {
  const {id} = useParams();
  return <ProductView key={id} id={id}/>;
}
