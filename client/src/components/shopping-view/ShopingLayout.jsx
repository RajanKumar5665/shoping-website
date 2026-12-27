import AuthPanel from "@/pages/auth/Login";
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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Clerk may use a full-page redirect for a social sign-in.
  const resumeCart = new URLSearchParams(search).get("resumeCart");
  // Consume the pending item once, including when an existing session is restored.
  useEffect(() => {
    if (!signedIn || handled.current === key) return;
    const params = new URLSearchParams(search);
    const productId = state?.productId || (resumeCart && resumeCart === sessionStorage.getItem("pendingCartProduct") ? resumeCart : null);
    if (!state?.signIn && !productId && !resumeCart) return;
    params.delete("resumeCart");
    sessionStorage.removeItem("pendingCartProduct");
    handled.current = key;
    const target = ["/shop/account", "/shop/checkout", "/shop/payment-success"].includes(state?.from?.pathname)
      ? state.from : { pathname, search: params.toString() };
    navigate(target, { replace: true, state: null });
    if (productId) addItem(productId);
  }, [signedIn, resumeCart, state, key, pathname, search, navigate, addItem]);

  return (
    <div className="flex min-h-screen flex-col overflow-clip bg-white">
      <ShopingHeader />
      <main><Outlet /></main>
      <footer className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 px-6 py-7 text-sm text-stone-600 sm:px-12">
        <span className="font-semibold text-[#52172a]">Rajan Shopping</span>
        <nav aria-label="Store policies" className="flex gap-5">
          <a className="hover:underline" href="/privacy.html">Privacy Policy</a>
          <a className="hover:underline" href="/terms.html">Terms of Service</a>
        </nav>
      </footer>
      <Dialog open={Boolean(state?.signIn && !signedIn)} onOpenChange={open => {
        if (!open) sessionStorage.removeItem("pendingCartProduct");
        if (!open) navigate({ pathname, search }, { replace: true, state: null });
      }}>
        <DialogContent aria-describedby={undefined}
          className="max-h-[90dvh] w-[92vw] max-w-md overflow-y-auto rounded-2xl px-3 pb-5 pt-10 sm:px-5 sm:rounded-2xl">
          <DialogTitle className="sr-only">Account access</DialogTitle>
          <AuthPanel />
        </DialogContent>
      </Dialog>
      <ProductDetails open={Boolean(details)} productDetails={details} />
    </div>
  );
}
