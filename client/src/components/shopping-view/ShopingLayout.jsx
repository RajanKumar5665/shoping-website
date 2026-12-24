import Login from "@/pages/auth/Login";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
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
    if (!signedIn || (!state?.signIn && !state?.productId) || handled.current === key) return;
    handled.current = key;
    navigate({ pathname, search }, { replace: true, state: null });
    if (state.productId) addItem(state.productId);
  }, [signedIn, state, key, pathname, search, navigate, addItem]);

  return (
    <div className="flex min-h-screen flex-col overflow-clip bg-white">
      <ShopingHeader />
      <main><Outlet /></main>
      <Dialog open={Boolean(state?.signIn && !signedIn)} onOpenChange={open => {
        if (!open) navigate({ pathname, search }, { replace: true, state: null });
      }}>
        <DialogContent aria-describedby={undefined}
          className="max-h-[90dvh] w-[92vw] max-w-md overflow-y-auto rounded-2xl p-7 pt-10 sm:rounded-2xl">
          <DialogTitle className="sr-only">{state?.productId ? "Sign in to add to cart" : "Profile sign in"}</DialogTitle>
          <Login />
        </DialogContent>
      </Dialog>
      <ProductDetails open={Boolean(details)} productDetails={details} />
    </div>
  );
}
