import { useDispatch } from "react-redux";
import { fetchProductsDetails } from "@/store/shop/products-slice";
import { ShoppingBag } from "lucide-react";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import useAddToCart from "./useAddToCart";

export default function ShopingProductTile({ product }) {
  const dispatch = useDispatch();
  const addItem = useAddToCart();
  const { _id, image, title, brand, category, price, salePrice, totalStock } = product;
  const sale = salePrice > 0 && salePrice < price;
  const badge = totalStock === 0 ? "Sold out" : totalStock < 10
    ? "Only " + totalStock + " left" : sale ? Math.round(100 * (1 - salePrice / price)) + "% off" : null;

  return (
    <article className="store-enter group flex min-w-0 flex-col">
      <button className="text-left" onClick={() => dispatch(fetchProductsDetails(_id))}>
        <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-stone-100">
          <img src={image} alt={title} loading="lazy"
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105" />
          {badge && <span className="absolute left-2 top-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#721e38]">{badge}</span>}
        </span>
        <span className="mt-4 block truncate text-xs uppercase tracking-widest text-stone-500">
          {[brandOptionsMap[brand] || brand, categoryOptionsMap[category] || category].filter(Boolean).join(" · ")}
        </span>
        <span className="mt-1 block truncate font-semibold">{title}</span>
        <span className="my-2 block font-semibold text-[#52172a]">
          ₹{sale ? salePrice : price} {sale && <del className="ml-1 text-sm font-normal text-stone-500">₹{price}</del>}
        </span>
      </button>
      <button disabled={totalStock === 0} onClick={() => addItem(_id)}
        className="mt-auto flex items-center justify-center gap-2 rounded-full border border-[#52172a] py-2.5 text-sm font-medium text-[#52172a] transition-colors hover:bg-[#52172a] hover:text-white disabled:opacity-50">
        <ShoppingBag size={16} />{totalStock === 0 ? "Sold out" : "Add to cart"}
      </button>
    </article>
  );
}
