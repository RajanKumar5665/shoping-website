import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import { getFeatureImages } from "@/store/common-slice";
import { fetchAllFilteredProducts } from "@/store/shop/products-slice";
import CatalogGrid from "@/components/shopping-view/CatalogGrid";
import banner from "@/assets/campaign.jpg";

export default function Home() {
  const dispatch = useDispatch();
  const { productList, isLoading, error } = useSelector(state => state.shopProducts);
  const { featureImageList } = useSelector(state => state.commonFeature);
  const slides = [{ image: banner }, ...(featureImageList || []).filter(item => item?.image)];
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    dispatch(getFeatureImages());
    dispatch(fetchAllFilteredProducts({ filterParams: {}, sortParams: "price-asc" }));
  }, [dispatch]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = setInterval(() => setSlide(index => (index + 1) % slides.length), 6500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-16 pt-4 lg:px-10">
      <section aria-label="Featured collection" className="relative grid overflow-hidden rounded-3xl bg-[#421423] text-[#fff5ea] md:grid-cols-[42%_58%]">
        <div className="relative aspect-[3/2] overflow-hidden md:order-last md:aspect-auto">
          <img key={slides[slide]?.image} src={slides[slide]?.image || banner}
            onError={event => { event.currentTarget.src = banner; }}
            className="store-hero absolute inset-0 h-full w-full object-cover object-[55%_12%]" alt="" />
        </div>
        <div className="store-enter bg-[radial-gradient(ellipse_at_bottom_left,#822e40,transparent_78%)] px-7 py-8 md:px-[12%] md:py-[16%]">
          <p className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.24em] text-[#efc3ae]">
            <span className="h-px w-9 bg-current" /> The everyday edit
          </p>
          <h1 className="font-serif text-5xl leading-[.95] tracking-[-.055em] md:text-[6.6vw] xl:text-[90px]">
            Your style,<br /><em className="text-[#f3c6ad]">your way.</em>
          </h1>
          <Link to="/shop/listing" className="group mt-7 inline-flex items-center gap-6 rounded-full bg-[#fff5ea] px-6 py-3.5 text-sm font-semibold text-[#52172a] hover:bg-white">
            Shop collection <ArrowRight size={18} className="motion-safe:transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {slides.length > 1 && <div className="absolute top-3 right-3 md:bottom-5 md:top-auto md:right-5 flex items-center gap-4 rounded-full bg-black/60 px-4 py-2">
          <button aria-label="Previous slide" onClick={() => setSlide((slide + slides.length - 1) % slides.length)}><ChevronLeft size={20} /></button>
          <span className="text-xs tabular-nums">{slide + 1} / {slides.length}</span>
          <button aria-label="Next slide" onClick={() => setSlide((slide + 1) % slides.length)}><ChevronRight size={20} /></button>
          <button aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div>}
      </section>

      <nav aria-label="Shop by category" className="my-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {Object.entries(categoryOptionsMap).map(([id, label], index) => (
          <Link key={id} to={"/shop/listing?categories=" + id} style={{ animationDelay: index * 70 + "ms" }}
            className="store-enter group relative flex h-20 items-end justify-between overflow-hidden rounded-2xl bg-[#f6efec] transition-colors hover:bg-[#52172a] hover:text-white p-4 font-serif text-xl text-[#52172a] last:col-span-2 md:h-28 md:last:col-span-1 lg:text-2xl">
            <span className="absolute left-4 top-3 font-sans text-[10px] tracking-widest opacity-70">0{index + 1}</span>
            {label}<ArrowUpRight className="absolute right-4 top-4 motion-safe:transition-transform group-hover:rotate-45" size={18} />
          </Link>
        ))}
      </nav>

      <section className="pt-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="font-serif text-3xl tracking-tight md:text-4xl">Featured products</h2>
          <Link to="/shop/listing" className="flex items-center gap-2 text-sm font-semibold">View all <ArrowRight size={16} /></Link>
        </div>
        <CatalogGrid products={productList.slice(0, 8)} loading={isLoading} error={error}
          retry={() => dispatch(fetchAllFilteredProducts({ filterParams: {}, sortParams: "price-asc" }))} />
      </section>

      <section className="mt-14 border-t pt-8">
        <h2 className="mb-5 font-serif text-3xl">Shop by brand</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(brandOptionsMap).map(([id, label]) => (
            <Link key={id} to={"/shop/listing?brands=" + encodeURIComponent(id)}
              className="rounded-full border px-5 py-2 text-sm hover:border-[#52172a] hover:bg-rose-50">{label}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
