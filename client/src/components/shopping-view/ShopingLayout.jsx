import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useAddToCart from "./useAddToCart";
import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import ShopingHeader from "./ShopingHeader";
import ProductDetails from "./ProductDetails";

export default function ShopingLayout() {
  const details = useSelector(state => state.shopProducts.productDetails);
  const { pathname, search, state, key } = useLocation();
  const navigate = useNavigate();
  const addItem = useAddToCart();
  const handled = useRef(null);
  const signedIn = useSelector(state => state.auth.isAuthenticated);

  // Consume the pending item once, including when an existing session is restored.
  useEffect(() => {
    if (!signedIn || !state?.productId || handled.current === key) return;
    handled.current = key;
    navigate({ pathname, search }, { replace: true, state: null });
    addItem(state.productId);
  }, [signedIn, state, key, pathname, search, navigate, addItem]);

  return (
    <div className="flex min-h-screen flex-col overflow-clip bg-white">
      <ShopingHeader />
      <main><Outlet /></main>
      <ProductDetails open={Boolean(details)} productDetails={details} />
    </div>
  );
}
