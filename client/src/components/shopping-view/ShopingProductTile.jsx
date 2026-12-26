import { useDispatch } from "react-redux";
import { fetchProductsDetails } from "@/store/shop/products-slice";
import { ShoppingCart } from "lucide-react";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import useAddToCart from "./useAddToCart";

export default function ShopingProductTile({ product, index = 0 }) {
  const dispatch = useDispatch();
  const addItem = useAddToCart();
  const { _id, image, title, brand, category, price, salePrice, totalStock } = product;
  const sale = salePrice > 0 && salePrice < price;
  const badge = totalStock === 0 ? "Sold out" : sale ? Math.round(100 * (1 - salePrice / price)) + "% off" : null;

  return (
    <article style={{ animationDelay: Math.min(index, 7) * 55 + "ms" }} className="store-enter group flex min-w-0 flex-col rounded-2xl border border-stone-200/80 bg-white p-2 shadow-sm motion-safe:transition-shadow hover:shadow-lg sm:p-3">
      <button className="min-w-0 text-left" onClick={() => dispatch(fetchProductsDetails(_id))}>
        <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-[#f6f4f1]">
          <img src={image} alt={title} loading="lazy"
            className="h-full w-full object-contain mix-blend-multiply motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105" />
          {badge && <span className="absolute left-2 top-2 rounded-full bg-[#721e38] px-2.5 py-1 text-[11px] font-semibold text-white">{badge}</span>}
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-white/95 py-2 text-center text-xs font-medium shadow-sm motion-safe:transition-all md:translate-y-12 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">Quick view</span>
        </span>
        <span className="mt-4 block truncate text-xs uppercase tracking-widest text-stone-500">
          {[brandOptionsMap[brand] || brand, categoryOptionsMap[category] || category].filter(Boolean).join(" · ")}
        </span>
        <span className="mt-1 line-clamp-2 break-words text-sm font-semibold sm:text-base">{title}</span>
        <span className="my-2 block font-semibold text-[#52172a]">
          ₹{sale ? salePrice : price} {sale && <del className="ml-1 text-sm font-normal text-stone-500">₹{price}</del>}
        </span>
        {totalStock > 0 && totalStock < 10 && <span className="mb-2 block text-xs text-amber-800">Only {totalStock} left</span>}
      </button>
      <button disabled={totalStock === 0} onClick={() => addItem(_id)}
        className="mt-auto flex items-center justify-center gap-2 rounded-full border border-[#ead8dd] bg-[#fbf4f5] py-2.5 text-sm font-medium text-[#52172a] transition-colors hover:bg-[#52172a] hover:text-white disabled:opacity-50">
        <ShoppingCart size={16} />{totalStock === 0 ? "Sold out" : "Add to cart"}
      </button>
    </article>
  );
}
