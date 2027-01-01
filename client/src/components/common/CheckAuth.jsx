import { clerkKey } from "@/lib/clerk";
import { useSelector } from "react-redux";
import { Skeleton } from "../ui/skeleton";
import { Navigate, useLocation } from "react-router-dom";

const publicPages = ["/shop/home", "/shop/listing", "/shop/search"];
const returnPages = [...publicPages, "/shop/account", "/shop/checkout", "/shop/payment-success"];

export default function CheckAuth({ isAuthenticated, children }) {
  const { pathname, search, state } = useLocation();
  const isLoading = useSelector(state => state.auth.isLoading);
  const path = pathname.replace(/\/+$/, "").toLowerCase();
  if (!path || path === "/shop") return <Navigate replace to="/shop/home" />;
  if (path.startsWith("/auth")) {
    const from = returnPages.includes(state?.from?.pathname) ? state.from : { pathname: "/shop/home" };
    if (isAuthenticated) return <Navigate replace to={from} />;
    const register = path === "/auth/register";
    return <Navigate replace to="/shop/home" state={register || state?.from
      ? { signIn: true, register, from } : null} />;
  }
  if (!isAuthenticated && !publicPages.includes(path) && !/^\/shop\/product\/[^/]+$/.test(path)) {
    if (isLoading && clerkKey) return <Skeleton className="h-20 w-full" />;
    return <Navigate replace to="/shop/home" state={{ signIn: true, from: { pathname, search } }} />;
  }
  return children;
}
