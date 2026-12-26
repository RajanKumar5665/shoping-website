import { useSelector } from "react-redux";
import { Skeleton } from "../ui/skeleton";
import { Navigate, useLocation } from "react-router-dom";

const publicPages = ["/shop/home", "/shop/listing", "/shop/search"];
const returnPages = [...publicPages, "/shop/account", "/shop/checkout", "/shop/payment-success"];

export default function CheckAuth({ isAuthenticated, user, children }) {
  const { pathname, search, state } = useLocation();
  const isLoading = useSelector(state => state.auth.isLoading);
  const path = pathname.replace(/\/+$/, "").toLowerCase();
  const admin = user?.role === "admin";

  if (admin && !path.startsWith("/admin/")) {
    return <Navigate replace to="/admin/dashboard" />;
  }
  if (!path || path === "/shop") return <Navigate replace to="/shop/home" />;
  if (path.startsWith("/auth")) {
    if (isAuthenticated) {
      const from = state?.from;
      const to = returnPages.includes(from?.pathname) ? from : "/shop/home";
      return <Navigate replace to={to} state={state?.productId ? { productId: state.productId } : null} />;
    }
    if (path === "/auth/register") {
      return <Navigate replace to="/shop/home" state={{
        ...state, signIn: true, register: true, from: state?.from ?? { pathname: "/shop/home" },
      }} />;
    }
    // Older shared links pointed directly to the login page.
    if (path === "/auth" || (path === "/auth/login" && !state?.from)) {
      return <Navigate replace to="/shop/home" />;
    }
    return children;
  }
  if (!isAuthenticated && !publicPages.includes(path)) {
    if (isLoading) return <Skeleton className="h-20 w-full" />;
    return <Navigate replace to="/auth/login" state={{ from: { pathname, search } }} />;
  }
  if (path.startsWith("/admin") && !admin) return <Navigate replace to="/unauth-page" />;
  return children;
}
