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

  return async function addItem(productId) {
    const userId = user?.userId || user?._id || user?.id;
    if (!isAuthenticated || !userId) {
      dispatch(setProductDetails());
      navigate("/auth/login", { state: { from: { pathname, search }, productId } });
      return;
    }
    try {
      await dispatch(addToCart({ userId, productId, quantity: 1 })).unwrap();
      dispatch(fetchCartItem(userId));
      toast.success("Added to cart");
    } catch (error) {
      if (error?.status === 401) {
        dispatch(setProductDetails());
        navigate("/auth/login", { state: { from: { pathname, search }, productId } });
        return;
      }
      toast.error(error?.message || "Could not add item to cart");
    }
  };
}
