import { useEffect, useRef, useState } from "react";
import { Heart, ShoppingCart, LoaderCircle } from "lucide-react";
import useAddToCart from "./useAddToCart";

export function trackPointer(event) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const velocity = Math.min(8, Math.max(-8, event.movementX * .22));
  el.style.setProperty("--rx", ((.5 - y / rect.height) * 7) + "deg");
  el.style.setProperty("--ry", ((x / rect.width - .5) * 8 + velocity) + "deg");
  el.style.setProperty("--mx", ((x / rect.width - .5) * 12) + "px");
  el.style.setProperty("--my", ((y / rect.height - .5) * 10) + "px");
  el.style.setProperty("--x", x + "px");
  el.style.setProperty("--y", y + "px");
}

export function CartAction({ product, className }) {
  const addItem = useAddToCart();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function add() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try { await addItem(product._id); }
    finally { lock.current = false; setBusy(false); }
  }
  return <button className={className + " bag-action"} disabled={busy || product.totalStock === 0} aria-busy={busy} onClick={add}>
    {busy ? <LoaderCircle size={16} className="motion-safe:animate-spin"/> : <ShoppingCart size={16}/>}
    {busy ? "Adding…" : product.totalStock === 0 ? "Sold out" : "Add to cart"}
  </button>;
}

export function SaveHeart({ id }) {
  const key = "rajan-shopping:saved:" + id;
  const [saved, setSaved] = useState(() => { try { return localStorage.getItem(key) === "1"; } catch { return false; } });
  return <button className="save-heart" aria-label={saved ? "Unsave product" : "Save product on this device"} aria-pressed={saved} onClick={() => {
    try { if (saved) localStorage.removeItem(key); else localStorage.setItem(key, "1"); } catch { /* Session state still works. */ }
    setSaved(!saved);
  }}><Heart size={22}/><Heart className="heart-fill" size={22}/></button>;
}

export function HoldRemove({ onRemove }) {
  const timer = useRef(null);
  const fired = useRef(false);
  const [holding, setHolding] = useState(false);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  function stop() { clearTimeout(timer.current); setHolding(false); }
  return <span className="inline-flex gap-2 text-xs">
    <button className="hold-remove" data-holding={holding} onPointerDown={e => {
      if (confirm || e.button !== 0) return;
      fired.current = false; setHolding(true);
      timer.current = setTimeout(() => { fired.current = true; setHolding(false); onRemove(); }, 700);
    }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop}
    onClick={() => {
      if (fired.current) { fired.current = false; return; }
      if (confirm) { setConfirm(false); onRemove(); } else setConfirm(true);
    }}>{confirm ? "Confirm removal" : "Hold to remove"}</button>
    {confirm && <button onClick={() => setConfirm(false)}>Cancel</button>}
  </span>;
}
