import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { addToCart, fetchCartItem } from "@/store/shop/cart";
import { setProductDetails } from "@/store/shop/products-slice";

export default function useAddToCart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { user, isAuthenticated } = useSelector(state => state.auth);

  function promptLogin(productId) {
    if (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) {
      sessionStorage.setItem("pendingCartProduct", productId);
    }
    dispatch(setProductDetails());
    const from = { pathname, search };
    navigate(from, { replace: true, state: { signIn: true, from, productId } });
  }

  return async function addItem(productId) {
    const userId = user?.userId || user?._id || user?.id;
    if (!isAuthenticated || !userId) return promptLogin(productId);
    try {
      await dispatch(addToCart({ userId, productId, quantity: 1 })).unwrap();
      dispatch(fetchCartItem(userId));
      toast.success("Added to cart");
    } catch (error) {
      if (error?.status === 401) return promptLogin(productId);
      toast.error(error?.message || "Could not add item to cart");
    }
  };
}
