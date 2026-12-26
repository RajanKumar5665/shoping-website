import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, ImageOff } from "lucide-react";
import { productImages } from "@/lib/productImages";

export default function ProductGallery({ product }) {
  const photos = productImages(product);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [broken, setBroken] = useState([]);
  const start = useRef(null);
  const strip = useRef(null);
  const source = photos[index];
  const missing = !source || broken.includes(source);
  function select(i) {
    setZoom(false);
    const next = (i + photos.length) % photos.length;
    setIndex(next);
    const row = strip.current;
    if (row) row.scrollLeft = next * (row.children[0].offsetWidth + 8) - row.clientWidth / 2 + 32;
  }
  const control = "absolute top-1/2 -translate-y-1/2 rounded-full bg-white/95 p-2 shadow-sm hover:bg-rose-50";
  return <section aria-label="Product photos" className="min-w-0 self-start bg-[#f4f0ec] p-3 pt-12 md:sticky md:top-0 md:p-5"
    onKeyDown={event => {
      if (photos.length < 2) return;
      if (event.key === "ArrowLeft") select(index - 1);
      if (event.key === "ArrowRight") select(index + 1);
    }}>
    <div className="relative overflow-hidden rounded-2xl bg-white">
      <button type="button" disabled={missing} aria-label={zoom ? "Zoom out" : "Zoom in"}
        onClick={() => setZoom(!zoom)}
        onTouchStart={e => {start.current = e.touches[0];}}
        onTouchEnd={e => {
          if (!start.current || photos.length < 2) return;
          const dx = e.changedTouches[0].clientX - start.current.clientX;
          const dy = e.changedTouches[0].clientY - start.current.clientY;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy))) select(index + (dx < 0 ? 1 : -1));
        }}
        onPointerMove={e => {
          if (!zoom || e.pointerType !== "mouse") return;
          const rect = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--origin", (e.clientX-rect.left)/rect.width*100 + "% " + (e.clientY-rect.top)/rect.height*100 + "%");
        }}
        onPointerLeave={e => e.currentTarget.style.removeProperty("--origin")}
        className={"grid h-[34dvh] w-full touch-pan-y place-items-center overflow-hidden md:h-[min(56dvh,530px)] " + (zoom ? "cursor-zoom-out" : "cursor-zoom-in")}>
        {missing ? <ImageOff className="text-stone-400"/> :
          <img key={source} alt={product.title + " photo " + (index+1)} src={source}
            onError={() => setBroken(old => [...old, source])}
            style={{ transformOrigin: "var(--origin, center)" }}
            className={"absolute inset-0 h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-300 " + (zoom ? "scale-[2]" : "")}/>}
        {!missing && <span className="absolute bottom-3 right-3 rounded-full bg-white p-2 shadow">{zoom ? <ZoomOut size={17}/> : <ZoomIn size={17}/>}</span>}
      </button>
      {photos.length > 1 && <>
        <button aria-label="Previous photo" onClick={() => select(index-1)} className={control + " left-2"}><ChevronLeft size={18}/></button>
        <button aria-label="Next photo" onClick={() => select(index+1)} className={control + " right-2"}><ChevronRight size={18}/></button>
        <span aria-live="polite" className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-xs text-white">{index+1} / {photos.length}</span>
      </>}
    </div>
    {photos.length > 1 && <div ref={strip} className="mt-3 flex gap-2 overflow-x-auto p-1">
      {photos.map((src,i) => <button key={src} aria-label={"View photo " + (i+1)} aria-pressed={index === i}
        onClick={() => select(i)} className="size-14 shrink-0 overflow-hidden rounded-xl bg-white opacity-70 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-[#702342]">
        <img src={src} alt="" className="h-full w-full object-contain"/>
      </button>)}
    </div>}
  </section>;
}
