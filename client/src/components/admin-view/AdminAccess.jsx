import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, ArrowRight } from "lucide-react";
import apiClient, { getAdminToken, setAdminToken } from "@/lib/apiClient";

export default function AdminAccess({ children }) {
  const [valid, setValid] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const target = ["/admin/products", "/admin/orders", "/admin/features"].includes(state?.from)
    ? state.from : "/admin/dashboard";

  const protectedPage = Boolean(children);
  useEffect(() => {
    let active = true;
    let timer;
    function end() {
      setAdminToken(null);
      setValid(false);
    }
    if (!getAdminToken()) {
      setValid(false);
      return;
    }
    window.addEventListener("admin-session-ended", end);
    apiClient.get("/api/manage/session").then(({data}) => {
      if (!active) return;
      if (!data.email) return end();
      setValid(true);
      timer = setTimeout(end, Math.max(0, data.expiresAt - Date.now()));
    }).catch(() => { if (active) setValid(false); });
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("admin-session-ended", end);
    };
  }, [protectedPage]);

  async function login(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const {data} = await apiClient.post("/api/manage/login", body);
      if (!data.token) throw new Error();
      setAdminToken(data.token);
      setValid(null);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reach the store server.");
      setBusy(false);
    }
  }

  if (valid === null) return <p className="p-8" role="status">Checking access…</p>;
  if (valid) return children || <Navigate to={target} replace />;
  if (children) return <Navigate to="/admin/login" replace state={{from: pathname}} />;
  return <main className="grid min-h-dvh place-items-center bg-[#f6f1ed] p-4">
    <form onSubmit={login} className="store-enter w-full max-w-md space-y-5 rounded-3xl border bg-white p-7 shadow-lg sm:p-10">
      <LockKeyhole className="rounded-2xl bg-[#52172a] p-3 text-white" size={48}/>
      <div><p className="shop-kicker">Store administration</p>
        <h1 className="mt-2 font-serif text-4xl text-[#421423]">Admin sign in</h1>
      </div>
      <label className="grid gap-2 text-sm font-medium">Email
        <input type="email" name="email" autoComplete="username" required className="rounded-xl border p-3"/>
      </label>
      <label className="grid gap-2 text-sm font-medium">Password
        <input type="password" name="password" autoComplete="current-password" required className="rounded-xl border p-3"/>
      </label>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <button disabled={busy} className="shop-action w-full">{busy ? "Signing in…" : "Sign in"} <ArrowRight size={17}/></button>
      <Link to="/shop/home" className="block text-center text-sm underline underline-offset-4">Return to store</Link>
    </form>
  </main>;
}
