import { useRef } from "react";
import { Link } from "react-router-dom";
import { trackPointer } from "./ShoppingActions";

export default function CampaignImage({ src, fallback }) {
  const trail = useRef(null);
  const last = useRef({ x: -1000, y: -1000, index: 0 });
  function move(e) {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    trackPointer(e);
    const previous = last.current;
    if (Math.hypot(e.clientX - previous.x, e.clientY - previous.y) < 85) return;
    const stamp = trail.current.children[previous.index % 4];
    const box = e.currentTarget.getBoundingClientRect();
    stamp.style.left = e.clientX - box.left + "px";
    stamp.style.top = e.clientY - box.top + "px";
    stamp.getAnimations().forEach(a => a.cancel());
    stamp.animate([{opacity:.7,transform:"translate(-50%,-50%) rotate(-7deg)"},{opacity:0,transform:"translate(-50%,-70%) rotate(4deg)"}],{duration:540});
    last.current = {x:e.clientX, y:e.clientY, index:previous.index+1};
  }
  return <Link to="/shop/listing" aria-label="Explore the collection" onPointerMove={move} className="campaign-photo relative block aspect-[3/2] overflow-hidden md:order-last md:aspect-auto">
    <img src={src} alt="" onError={e=>{if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback;}} className="h-full w-full absolute inset-0 object-cover object-[55%_12%]"/>
    <span ref={trail} aria-hidden="true" className="campaign-trail">{[0,1,2,3].map(i=><img key={i} src={src} alt=""/>)}</span>
    <span aria-hidden="true" className="cursor-caption">Explore ↗</span>
  </Link>;
}
