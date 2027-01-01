import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play } from "lucide-react";
import { brandOptionsMap } from "@/config";

export default function BrandRail() {
  const row = useRef(null);
  const [paused,setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const el = row.current;
    const observer = new IntersectionObserver(([entry]) => { el.dataset.visible = String(entry.isIntersecting); });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const brands = Object.entries(brandOptionsMap);
  return <section className="mt-12 overflow-hidden rounded-2xl bg-[#f7eeea] py-5">
    <div className="mb-4 flex items-center justify-between px-5"><h2 className="font-serif text-3xl">Shop by brand</h2>
      <button aria-label={paused ? "Play brand marquee" : "Pause brand marquee"} aria-pressed={paused} onClick={()=>setPaused(!paused)} className="rail-toggle rounded-full border border-[#d9bfc6] bg-white p-2">{paused ? <Play size={16}/> : <Pause size={16}/>}</button></div>
    <div ref={row} data-paused={paused} className="brand-rail">
      <div className="brand-track">{[false,true].map(copy=><div key={String(copy)} aria-hidden={copy || undefined} className="brand-group">{brands.map(([id,label])=><Link key={id} tabIndex={copy ? -1 : undefined} to={"/shop/listing?brands="+encodeURIComponent(id)}>{label}</Link>)}</div>)}</div>
    </div>
  </section>;
}
